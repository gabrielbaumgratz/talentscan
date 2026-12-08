const express = require("express");
const fs = require("fs");
const router = express.Router();

const { onlyOwner } = require("../middleware/auth");
const upload = require("../upload");
const extrairTexto = require("../services/pdfService");
const ia = require("../services/iaService");
const {
  normalizarClassificacao,
  normalizarVaga,
  normalizarCompatibilidade
} = require("../utils/normalizar");
const Analise = require("../models/Analise");
const ClassificacaoCurriculo = require("../models/ClassificacaoCurriculo");
const VagaGerada = require("../models/VagaGerada");
const CompatibilidadeVaga = require("../models/CompatibilidadeVaga");

// Pega so strings do corpo (evita objetos tipo { $ne: null } chegarem em consultas do Mongo)
const str = (v) => (typeof v === "string" ? v.trim() : "");

// POST /api/classificacao/analisar: classifica um curriculo.
// Aceita um curriculo ja analisado (curriculoId) OU um arquivo novo, que tambem entra no historico.
router.post("/classificacao/analisar", upload.single("curriculo"), async (req, res) => {
  try {
    const userId = req.userId;
    const curriculoId = str(req.body.curriculoId);

    let analise = null;
    let texto = "";
    let nomeArquivo = req.file?.originalname || "Currículo";

    if (curriculoId) {
      analise = await Analise.findOne({ _id: curriculoId, userId });

      if (!analise) {
        return res.status(404).json({ erro: "Currículo não encontrado no histórico" });
      }

      texto = analise.texto;
      nomeArquivo = analise.nomeArquivo;
    } else if (req.file) {
      texto = await extrairTexto(req.file.path);
    } else {
      return res.status(400).json({ erro: "Selecione um currículo do histórico ou envie um arquivo" });
    }

    const classificacaoIA = normalizarClassificacao(await ia.classificarCurriculo(texto));

    // arquivo novo tambem entra no historico de analises
    if (!analise) {
      analise = await Analise.create({
        nomeArquivo,
        texto,
        userId,
        analise: {
          nota: classificacaoIA.pontuacaoGeral,
          pontosFortes: classificacaoIA.pontosFortes,
          pontosFracos: classificacaoIA.pontosFracos,
          sugestoes: classificacaoIA.sugestoesMelhoria
        }
      });
    }

    const classificacao = await ClassificacaoCurriculo.create({
      userId,
      curriculoId: analise._id,
      nomeArquivo,
      ...classificacaoIA
    });

    return res.json({ mensagem: "Classificação salva com sucesso!", classificacao });
  } finally {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
  }
});

// GET: classificacoes do usuario, da mais nova para a mais antiga
router.get("/classificacao/historico/:userId", onlyOwner(), async (req, res) => {
  const classificacoes = await ClassificacaoCurriculo.find({ userId: req.userId })
    .sort({ dataCriacao: -1 });

  return res.json(classificacoes);
});

// POST /api/vagas/gerar: cria e salva uma vaga de exemplo gerada pela IA
router.post("/vagas/gerar", async (req, res) => {
  const area = str(req.body.area);
  const nivel = str(req.body.nivel);

  if (!area || !nivel) {
    return res.status(400).json({ erro: "area e nivel são obrigatórios" });
  }

  const vagaIA = normalizarVaga(await ia.gerarVaga(area, nivel));
  const vaga = await VagaGerada.create({ userId: req.userId, area, nivel, ...vagaIA });

  return res.json({ mensagem: "Vaga gerada com sucesso!", vaga });
});

// POST /api/compatibilidade/analisar: compara uma classificacao com uma vaga gerada (vagaId)
// ou colada pelo usuario (vagaPersonalizada). Os dois registros precisam ser do proprio usuario.
router.post("/compatibilidade/analisar", async (req, res) => {
  const userId = req.userId;
  const { classificacaoId, vagaId, vagaPersonalizada } = req.body;

  if (!classificacaoId) {
    return res.status(400).json({ erro: "classificacaoId é obrigatório" });
  }

  const classificacao = await ClassificacaoCurriculo.findOne({ _id: classificacaoId, userId });

  if (!classificacao) {
    return res.status(404).json({ erro: "Classificação não encontrada" });
  }

  let vaga = null;
  let dadosVaga = vagaPersonalizada;

  if (vagaId) {
    vaga = await VagaGerada.findOne({ _id: vagaId, userId });

    if (!vaga) {
      return res.status(404).json({ erro: "Vaga gerada não encontrada" });
    }

    dadosVaga = vaga.toObject();
  }

  if (!dadosVaga || typeof dadosVaga !== "object") {
    return res.status(400).json({ erro: "Informe uma vaga gerada ou uma vaga personalizada" });
  }

  // o texto original vai junto: sem ele a IA so ve o resumo e acusa como "ausente" o que esta no curriculo
  const analise = await Analise.findOne({ _id: classificacao.curriculoId, userId });

  const compatibilidadeIA = normalizarCompatibilidade(
    await ia.analisarCompatibilidade(classificacao.toObject(), dadosVaga, analise?.texto)
  );

  const compatibilidade = await CompatibilidadeVaga.create({
    userId,
    classificacaoId,
    vagaId: vaga?._id,
    vagaPersonalizada: vaga ? undefined : vagaPersonalizada,
    ...compatibilidadeIA
  });

  return res.json({ mensagem: "Compatibilidade analisada com sucesso!", compatibilidade });
});

// GET: historico de comparacoes do usuario
router.get("/compatibilidade/historico/:userId", onlyOwner(), async (req, res) => {
  const compatibilidades = await CompatibilidadeVaga.find({ userId: req.userId })
    .sort({ dataCriacao: -1 });

  return res.json(compatibilidades);
});

module.exports = router;
