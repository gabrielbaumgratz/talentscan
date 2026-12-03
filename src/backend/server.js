// Ponto de entrada da API.
// Monta o Express, liga CORS, registra as rotas e conecta no MongoDB.
// Rotas publicas: "/" (saude) e /api/auth/register|login. O resto exige token JWT.
require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/connection");
const { requireAuth } = require("./middleware/auth");
const errorHandler = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const analysisRoutes = require("./routes/analysisRoutes");
const classificacaoCompatibilidadeRoutes = require("./routes/classificacaoCompatibilidadeRoutes");

// Exportado sem subir o servidor para os testes poderem usar o app direto.
const app = express();

// Em desenvolvimento aceita qualquer porta de localhost (o Vite troca de porta se a 5173 estiver ocupada).
// Em producao, defina CORS_ORIGIN com o endereco do front.
const origensLiberadas = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : null;
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || origensLiberadas?.includes(origin)) return cb(null, true);
    if (!origensLiberadas && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
    cb(null, false);
  }
}));
app.use(express.json({ limit: "1mb" }));

// Rota de saude: serve para conferir se a API esta no ar
app.get("/", (req, res) => res.json({ message: "API funcionando" }));

app.use("/api/auth", authRoutes);

// tudo abaixo exige login
app.use("/api", requireAuth, uploadRoutes);
app.use("/api", requireAuth, analysisRoutes);
app.use("/api", requireAuth, classificacaoCompatibilidadeRoutes);

// Sempre por ultimo: captura qualquer erro lancado nas rotas acima
app.use(errorHandler);

// Valida o ambiente, conecta no banco e so entao abre a porta.
async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error("Defina JWT_SECRET no arquivo src/backend/.env (rode npm run doctor para ver o que falta)");
  }

  if (!process.env.GEMINI_API_KEY) {
    console.warn("Aviso: GEMINI_API_KEY não definida. Login e histórico funcionam, mas as análises de IA vão falhar.");
  }

  await connectDB();

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
}

// So sobe o servidor quando rodado direto (node server.js), nao quando importado pelos testes
if (require.main === module) {
  start().catch((erro) => {
    console.error("Falha ao iniciar:", erro.message);
    process.exit(1);
  });
}

module.exports = app;
