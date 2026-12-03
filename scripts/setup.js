// Prepara o projeto: instala as dependencias e cria src/backend/.env
// Uso: npm run setup
const { execSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..");
const backend = path.join(raiz, "src", "backend");
const front = path.join(raiz, "src", "front");

const major = parseInt(process.versions.node.split(".")[0], 10);
if (major < 18) {
  console.error(`Node ${process.versions.node} é antigo. Instale o Node 18 ou mais novo: https://nodejs.org`);
  process.exit(1);
}

for (const [nome, dir] of [["back-end", backend], ["front-end", front]]) {
  console.log(`\n> Instalando dependências do ${nome}...`);
  execSync("npm install", { cwd: dir, stdio: "inherit" });
}

const env = path.join(backend, ".env");
if (fs.existsSync(env)) {
  console.log("\n> src/backend/.env já existe, não mexi nele.");
} else {
  const modelo = fs.readFileSync(path.join(backend, ".env.example"), "utf8")
    .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${crypto.randomBytes(32).toString("hex")}`);
  fs.writeFileSync(env, modelo);
  console.log("\n> Criei src/backend/.env com um JWT_SECRET novo.");
}

console.log(`
Falta só preencher no arquivo src/backend/.env:
  MONGODB_URI     (banco: veja o README, tem opção grátis no Atlas ou com Docker)
  GEMINI_API_KEY  (chave grátis: https://aistudio.google.com/apikey)

Depois rode:
  npm run doctor   confere se está tudo certo
  npm run dev      sobe o back-end e o front-end juntos
`);
