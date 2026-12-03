const express = require("express");
const { onlyOwner } = require("../middleware/auth");
const router = express.Router();
const Analise = require("../models/Analise");
const ia = require("../services/iaService");

// GET /api/progress/:userId: as 20 analises mais recentes (sem o texto) para o grafico de evolucao
router.get("/progress/:userId", onlyOwner(), async (req, res) => {
  // as 20 mais recentes, em ordem cronologica
  const analises = await Analise.find({ userId: req.userId })
    .select("-texto")
    .sort({ data: -1 })
    .limit(20);

  res.json(analises.reverse());
});

// POST /api/aprimorar-texto: melhora um trecho do curriculo com IA (usado no criador de curriculo)
router.post("/aprimorar-texto", async (req, res) => {
  const { texto, contexto } = req.body;
  if (typeof texto !== "string" || typeof contexto !== "string" || !texto.trim() || !contexto.trim()) {
    return res.status(400).json({ erro: "Texto e contexto são obrigatórios." });
  }
  if (texto.length > 5000) {
    return res.status(400).json({ erro: "Texto grande demais (máx. 5000 caracteres)." });
  }
  const resultado = await ia.aprimorarTexto(texto, contexto);
  res.json(resultado);
});

module.exports = router;