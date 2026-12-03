// Diagnostico: confere .env, MongoDB e chave do Gemini e diz o que consertar.
// Uso: npm run doctor
const fs = require("fs");
const path = require("path");
const envPath = path.join(__dirname, "..", ".env");
require("dotenv").config({ path: envPath, quiet: true });
const mongoose = require("mongoose");
const ia = require("../services/iaService");

let falhas = 0;
const ok = (m) => console.log(`  [ok]    ${m}`);
const ruim = (m, dica) => { falhas++; console.log(`  [erro]  ${m}${dica ? `\n          -> ${dica}` : ""}`); };
const aviso = (m) => console.log(`  [aviso] ${m}`);

(async () => {
  console.log("\nTalentScan doctor\n");

  const major = parseInt(process.versions.node.split(".")[0], 10);
  major >= 18 ? ok(`Node ${process.versions.node}`) : ruim(`Node ${process.versions.node} é antigo`, "Instale o Node 18 ou mais novo: https://nodejs.org");

  if (!fs.existsSync(envPath)) {
    ruim("Arquivo src/backend/.env não existe", "Rode: npm run setup (ou copie .env.example para .env e preencha)");
  } else {
    ok("Arquivo .env encontrado");
  }

  const { MONGODB_URI, MONGO_URI, JWT_SECRET, GEMINI_API_KEY } = process.env;
  const uri = MONGODB_URI || MONGO_URI;

  if (!JWT_SECRET) ruim("JWT_SECRET vazio", "Coloque qualquer texto longo e aleatório no .env");
  else if (/troque_por/i.test(JWT_SECRET)) aviso("JWT_SECRET ainda é o valor de exemplo (ok para testar, troque para usar de verdade)");
  else ok("JWT_SECRET definido");

  if (!uri) {
    ruim("MONGODB_URI vazio", "Veja no README como criar um banco grátis no MongoDB Atlas ou subir um com Docker");
  } else {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      ok(`MongoDB conectado (${mongoose.connection.host})`);
      await mongoose.disconnect();
    } catch (e) {
      const m = String(e.message);
      let dica = "Confira a MONGODB_URI e se o MongoDB está rodando";
      if (/ECONNREFUSED/.test(m)) dica = "Nada respondeu nessa porta. O MongoDB local não está rodando? Rode: docker compose up -d mongo (ou inicie o serviço do Mongo)";
      if (/ENOTFOUND|querySrv/.test(m)) dica = "Não achei o host. Copie a string de conexão de novo no Atlas (Connect > Drivers) e confira sua internet";
      if (/authentication failed|bad auth/i.test(m)) dica = "Usuário ou senha do banco errados na MONGODB_URI (se a senha tem caracteres especiais, codifique com URL encode)";
      if (/Server selection timed out|whitelist|IP/i.test(m)) dica = "No Atlas, vá em Network Access e libere seu IP (Add Current IP Address)";
      ruim(`Não conectou no MongoDB: ${m.slice(0, 120)}`, dica);
    }
  }

  if (!GEMINI_API_KEY || /sua_chave/i.test(GEMINI_API_KEY)) {
    ruim("GEMINI_API_KEY vazia", "Gere uma chave grátis em https://aistudio.google.com/apikey e cole no .env");
  } else {
    try {
      const modelos = await ia._interno.listarModelos();
      ok(`Chave do Gemini aceita (${modelos.length} modelos visíveis)`);
      const sugerido = ia._interno.escolherModelo(modelos);
      const configurado = process.env.GEMINI_MODEL;
      if (configurado) {
        const existe = modelos.some((m) => m.name === `models/${configurado}`);
        existe ? ok(`GEMINI_MODEL=${configurado} existe`) : ruim(`GEMINI_MODEL=${configurado} não existe para sua chave`, `Use ${sugerido || "outro modelo da lista"} ou apague a linha`);
      } else if (sugerido) {
        ok(`Modelo usado se o padrão falhar: ${sugerido}`);
      }
      try {
        await ia.gerarVaga("Teste", "Junior");
        ok("Teste de IA respondeu");
      } catch (e) {
        ruim(`Teste de IA falhou: ${e.message}`);
      }
    } catch (e) {
      const m = String(e.message);
      ruim(`Chave do Gemini não funcionou (${m})`, /40[03]/.test(m) ? "Chave inválida ou sem permissão. Gere outra em https://aistudio.google.com/apikey" : "Confira sua internet e tente de novo");
    }
  }

  console.log(falhas ? `\n${falhas} problema(s). Corrija e rode de novo: npm run doctor\n` : "\nTudo certo. Pode rodar: npm run dev\n");
  process.exit(falhas ? 1 : 0);
})();
