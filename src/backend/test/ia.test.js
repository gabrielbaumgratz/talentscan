const { test } = require("node:test");
const assert = require("node:assert");

process.env.GEMINI_API_KEY = "x";
const { GoogleGenerativeAI } = require("@google/generative-ai");
const servico = require("../services/iaService");
const { _interno: ia } = servico;

const modelo = (name, metodos = ["generateContent"]) => ({ name: `models/${name}`, supportedGenerationMethods: metodos });

test("escolherModelo prefere o flash estavel mais novo", () => {
  const lista = [
    modelo("gemini-2.5-flash"), modelo("gemini-3.5-flash"), modelo("gemini-4.0-flash-lite"),
    modelo("gemini-4.0-flash-preview"), modelo("gemini-3.5-flash-image"), modelo("embedding-001", ["embedContent"])
  ];
  assert.equal(ia.escolherModelo(lista), "gemini-3.5-flash");
});

test("escolherModelo cai para lite/preview se for o unico flash e para null sem opcoes", () => {
  assert.equal(ia.escolherModelo([modelo("gemini-3.0-flash-lite")]), "gemini-3.0-flash-lite");
  assert.equal(ia.escolherModelo([]), null);
  assert.equal(ia.escolherModelo([modelo("embedding-001", ["embedContent"])]), null);
});

test("traduzirErro devolve mensagem acionavel", () => {
  assert.match(ia.traduzirErro(new Error("[400] API key not valid")), /Chave do Gemini inválida/);
  assert.match(ia.traduzirErro(new Error("[404] model not found")), /GEMINI_MODEL/);
  assert.match(ia.traduzirErro(new Error("[429] quota exceeded")), /Limite gratuito/);
  assert.match(ia.traduzirErro(new Error("fetch failed")), /internet/);
  assert.match(ia.traduzirErro(new SyntaxError("Unexpected token")), /formato/);
});

test("prompts que leem curriculo informam a data de hoje em Sao Paulo", async (t) => {
  // 02:00 UTC de 1o de janeiro ainda e 31 de dezembro em Sao Paulo
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2028-01-01T02:00:00Z") });

  const prompts = [];
  t.mock.method(GoogleGenerativeAI.prototype, "getGenerativeModel", () => ({
    generateContent: async (prompt) => {
      prompts.push(prompt);
      return { response: { text: () => "{}" } };
    }
  }));

  await servico.analisarCurriculo("cv");
  await servico.classificarCurriculo("cv");
  await servico.analisarCompatibilidade({}, {}, "cv");
  await servico.aprimorarTexto("texto", "Resumo");

  assert.equal(prompts.length, 4);
  for (const prompt of prompts) assert.match(prompt, /Data de hoje: 31 de dezembro de 2027\./);
});
