const multer = require("multer");
const fs = require("fs");

// Tratamento central de erros das rotas.
// Regra: erro com `status` (< 500) mostra a propria mensagem; erro inesperado vira 500 generico
// e so vai para o log do servidor (nunca devolve stack nem detalhes internos ao cliente).
module.exports = (err, req, res, next) => {
  if (req.file?.path) fs.unlink(req.file.path, () => {});

  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "O arquivo passa de 5 MB." : "Erro no envio do arquivo.";
    return res.status(400).json({ erro: msg });
  }

  if (err.name === "CastError" || err.name === "ValidationError") {
    return res.status(400).json({ erro: "Dados inválidos." });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido." });
  }

  const status = err.status || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    erro: status === 500 ? "Erro interno do servidor." : err.message
  });
};
