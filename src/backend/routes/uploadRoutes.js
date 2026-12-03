const express = require("express");
const { onlyOwner } = require("../middleware/auth");
const router = express.Router();

const upload = require("../upload");
const extrairTexto = require("../services/pdfService");
const ia = require("../services/iaService");
const Analise = require("../models/Analise");
const fs = require("fs");
const { normalizarAnalise } = require("../utils/normalizar");

// POST /api/upload: recebe o arquivo, extrai o texto, pede a analise para a IA e salva no historico.
// O dono vem do token (req.userId), nunca do corpo da requisicao.
router.post("/upload", upload.single("curriculo"), async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({ erro: "Nenhum arquivo enviado" });
    }

    const userId = req.userId;

    const caminho = req.file.path;

    const texto = await extrairTexto(caminho);

    const analiseIA = normalizarAnalise(await ia.analisarCurriculo(texto));

    const novaAnalise = await Analise.create({
      nomeArquivo: req.file.originalname,
      texto: texto,
      analise: analiseIA,
      userId: userId
    });

  return res.json({
  mensagem: "Análise salva com sucesso!",
  analise: novaAnalise.analise
});

  } finally {
    if (req.file?.path) fs.unlink(req.file.path, () => {});
  }
});



// GET /api/analises/:userId: historico do usuario.
// Sem ?page devolve a lista toda (array). Com ?page=N&limit=M devolve { items, total, page, pages }.
router.get("/analises/:userId", onlyOwner(), async (req, res) => {
  const filtro = { userId: req.userId };

  if (req.query.page === undefined) {
    return res.json(await Analise.find(filtro).select("-texto").sort({ data: -1 }));
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const [items, total] = await Promise.all([
    Analise.find(filtro).select("-texto").sort({ data: -1 }).skip((page - 1) * limit).limit(limit),
    Analise.countDocuments(filtro)
  ]);

  return res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

module.exports = router;