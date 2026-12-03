const { test, before, after } = require("node:test");
const assert = require("node:assert");
const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");

process.env.JWT_SECRET = "segredo-de-teste";
process.env.GEMINI_API_KEY = "x";

// troca a IA por respostas fixas (sem rede)
const ia = require("../services/iaService");
ia.analisarCurriculo = async () => ({ nota: 150, pontosFortes: ["a"], pontosFracos: "invalido", sugestoes: ["s"] });
ia.classificarCurriculo = async () => ({ areaPrincipal: "Back-end", pontuacaoGeral: 80, hardSkills: ["Node"] });
ia.gerarVaga = async () => ({ titulo: "Dev Node", tecnologias: ["Node"] });
ia.analisarCompatibilidade = async () => ({ porcentagemCompatibilidade: 77 });
ia.aprimorarTexto = async (t) => ({ textoAprimorado: t.toUpperCase() });
const app = require("../server");

let mongod, server, base;
let tokenA, userA, tokenB, userB;

const fs = require("fs");
const path = require("path");
const pdf = () => fs.readFileSync(path.join(__dirname, "fixture-cv.pdf"));

const api = (path, { token, method = "GET", json, form } = {}) =>
  fetch(base + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(json && { "Content-Type": "application/json" })
    },
    body: json ? JSON.stringify(json) : form
  });

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
});

test("cadastro valida dados e devolve token sem senha", async () => {
  let r = await api("/api/auth/register", { method: "POST", json: { name: "A", email: "x", password: "abc123" } });
  assert.equal(r.status, 400);
  r = await api("/api/auth/register", { method: "POST", json: { name: "A", email: "usuario@exemplo.com", password: "abcdef" } });
  assert.equal(r.status, 400); // sem numero

  r = await api("/api/auth/register", { method: "POST", json: { name: "Seu nome", email: "USUARIO@exemplo.com", password: "abc123" } });
  assert.equal(r.status, 201);
  const body = await r.json();
  assert.ok(body.token);
  assert.equal(body.user.password, undefined);
  assert.equal(body.user.email, "usuario@exemplo.com");
  tokenA = body.token; userA = body.user._id;

  r = await api("/api/auth/register", { method: "POST", json: { name: "Seu nome", email: "outro@exemplo.com", password: "abc123" } });
  ({ token: tokenB, user: { _id: userB } } = await r.json());

  r = await api("/api/auth/register", { method: "POST", json: { name: "Seu nome", email: "usuario@exemplo.com", password: "abc123" } });
  assert.equal(r.status, 400); // duplicado
});

test("login: ok e erro generico", async () => {
  let r = await api("/api/auth/login", { method: "POST", json: { email: "usuario@exemplo.com", password: "abc123" } });
  assert.equal(r.status, 200);
  assert.ok((await r.json()).token);

  r = await api("/api/auth/login", { method: "POST", json: { email: "usuario@exemplo.com", password: "errada1" } });
  assert.equal(r.status, 401);
  r = await api("/api/auth/login", { method: "POST", json: { email: "nao@existe.com", password: "abc123" } });
  assert.equal(r.status, 401);
  r = await api("/api/auth/login", { method: "POST", json: {} });
  assert.equal(r.status, 400);
});

test("rotas exigem token e respeitam o dono", async () => {
  assert.equal((await api(`/api/analises/${userA}`)).status, 401);
  assert.equal((await api(`/api/analises/${userA}`, { token: "lixo" })).status, 401);
  assert.equal((await api(`/api/analises/${userA}`, { token: tokenB })).status, 403);
  assert.equal((await api(`/api/auth/profile/${userA}`, { token: tokenB })).status, 403);
  assert.equal((await api(`/api/auth/profile/${userA}`, { token: tokenA })).status, 200);
});

test("upload: valida formato, analisa e salva com nota limitada", async () => {
  let form = new FormData();
  form.append("curriculo", new Blob(["oi"]), "x.txt");
  let r = await api("/api/upload", { method: "POST", token: tokenA, form });
  assert.equal(r.status, 400);

  form = new FormData();
  form.append("curriculo", new Blob([pdf()]), "cv.pdf");
  r = await api("/api/upload", { method: "POST", token: tokenA, form });
  assert.equal(r.status, 200, await r.clone().text());
  const { analise } = await r.json();
  assert.equal(analise.nota, 100);
  assert.deepEqual(analise.pontosFracos, []);

  r = await api(`/api/analises/${userA}`, { token: tokenA });
  const lista = await r.json();
  assert.equal(lista.length, 1);
  assert.equal(lista[0].nomeArquivo, "cv.pdf");

  r = await api(`/api/progress/${userA}`, { token: tokenA });
  const prog = await r.json();
  assert.equal(prog.length, 1);
  assert.equal(prog[0].texto, undefined);

  // outro usuario nao ve nada
  r = await api(`/api/analises/${userB}`, { token: tokenB });
  assert.equal((await r.json()).length, 0);
});

test("historico paginado", async () => {
  for (let i = 0; i < 2; i++) {
    const form = new FormData();
    form.append("curriculo", new Blob([pdf()]), `extra${i}.pdf`);
    await api("/api/upload", { method: "POST", token: tokenA, form });
  }
  let r = await api(`/api/analises/${userA}?page=1&limit=2`, { token: tokenA });
  let body = await r.json();
  assert.equal(body.items.length, 2);
  assert.equal(body.total, 3);
  assert.equal(body.pages, 2);
  assert.equal(body.items[0].texto, undefined);

  r = await api(`/api/analises/${userA}?page=2&limit=2`, { token: tokenA });
  assert.equal((await r.json()).items.length, 1);

  r = await api(`/api/analises/${userA}?page=abc&limit=9999`, { token: tokenA });
  body = await r.json();
  assert.equal(body.page, 1);
  assert.equal(body.items.length, 3);
});

test("classificar -> gerar vaga -> compatibilidade", async () => {
  const [{ _id: curriculoId }] = await (await api(`/api/analises/${userA}`, { token: tokenA })).json();

  let form = new FormData();
  form.append("curriculoId", curriculoId);
  let r = await api("/api/classificacao/analisar", { method: "POST", token: tokenA, form });
  assert.equal(r.status, 200);
  const { classificacao } = await r.json();
  assert.equal(classificacao.areaPrincipal, "Back-end");

  // curriculo de outro usuario: 404
  form = new FormData();
  form.append("curriculoId", curriculoId);
  r = await api("/api/classificacao/analisar", { method: "POST", token: tokenB, form });
  assert.equal(r.status, 404);

  r = await api("/api/vagas/gerar", { method: "POST", token: tokenA, json: { area: "Back-end", nivel: "Júnior" } });
  assert.equal(r.status, 200);
  const { vaga } = await r.json();

  r = await api("/api/compatibilidade/analisar", {
    method: "POST", token: tokenA, json: { classificacaoId: classificacao._id, vagaId: vaga._id }
  });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).compatibilidade.porcentagemCompatibilidade, 77);

  r = await api(`/api/compatibilidade/historico/${userA}`, { token: tokenA });
  assert.equal((await r.json()).length, 1);

  r = await api("/api/compatibilidade/analisar", {
    method: "POST", token: tokenA, json: { classificacaoId: "nao-e-id" }
  });
  assert.equal(r.status, 400);
});

test("aprimorar texto", async () => {
  let r = await api("/api/aprimorar-texto", { method: "POST", token: tokenA, json: { texto: "abc", contexto: "Resumo" } });
  assert.equal((await r.json()).textoAprimorado, "ABC");
  r = await api("/api/aprimorar-texto", { method: "POST", token: tokenA, json: { texto: "abc" } });
  assert.equal(r.status, 400);
});

test("falha da IA vira 502 e nao salva analise", async () => {
  const original = ia.analisarCurriculo;
  ia.analisarCurriculo = async () => { throw Object.assign(new Error("A IA não conseguiu processar agora."), { status: 502 }); };
  const form = new FormData();
  form.append("curriculo", new Blob([pdf()]), "cv2.pdf");
  const r = await api("/api/upload", { method: "POST", token: tokenB, form });
  assert.equal(r.status, 502);
  assert.equal((await (await api(`/api/analises/${userB}`, { token: tokenB })).json()).length, 0);
  ia.analisarCurriculo = original;
});

test("CORS libera qualquer porta de localhost e bloqueia outros sites", async () => {
  let r = await fetch(base + "/", { headers: { Origin: "http://localhost:5199" } });
  assert.equal(r.headers.get("access-control-allow-origin"), "http://localhost:5199");
  r = await fetch(base + "/", { headers: { Origin: "https://evil.example" } });
  assert.equal(r.headers.get("access-control-allow-origin"), null);
});

test("entradas com tipo errado voltam 400 e nao 500", async () => {
  let r = await api("/api/auth/register", { method: "POST", json: { name: 123, email: "novo@exemplo.com", password: "abc123" } });
  assert.equal(r.status, 400);

  r = await api(`/api/auth/profile/${userA}`, { method: "PUT", token: tokenA, json: { name: "Seu nome", email: { $ne: null } } });
  assert.equal(r.status, 400);

  r = await api(`/api/auth/profile/${userA}`, { method: "PUT", token: tokenA, json: { name: "Seu nome", email: "invalido" } });
  assert.equal(r.status, 400);
});

test("listagem completa nao devolve o texto do curriculo", async () => {
  const r = await api(`/api/analises/${userA}`, { token: tokenA });
  const lista = await r.json();
  assert.ok(lista.length > 0);
  assert.ok(lista.every((a) => a.texto === undefined));
});

test("arquivo corrompido volta 422 com mensagem clara", async () => {
  const form = new FormData();
  form.append("curriculo", new Blob(["isso nao e um pdf de verdade"]), "quebrado.pdf");
  const r = await api("/api/upload", { method: "POST", token: tokenA, form });
  assert.equal(r.status, 422);
  assert.match((await r.json()).erro, /corrompido/);
});
