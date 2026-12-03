const { test } = require("node:test");
const assert = require("node:assert");

process.env.GEMINI_API_KEY = "x";
const { _interno: ia } = require("../services/iaService");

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
