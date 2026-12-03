// Configuracao do multer para receber o curriculo (PDF ou DOCX).
const fs = require("fs");
const os = require("os");
const path = require("path");
const multer = require("multer");

// Pasta temporaria do sistema: o arquivo so existe durante a analise e e apagado em seguida
const uploadDir = path.join(os.tmpdir(), "talentscan-uploads");
fs.mkdirSync(uploadDir, { recursive: true });

// Extensoes aceitas. A checagem e pela extensao do nome enviado.
const EXTENSOES = [".pdf", ".docx"];

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    // nome gerado pelo servidor: nunca confia no nome enviado pelo cliente
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!EXTENSOES.includes(ext)) {
      return cb(Object.assign(new Error("Envie um arquivo PDF ou DOCX."), { status: 400 }));
    }
    cb(null, true);
  }
});

module.exports = upload;
