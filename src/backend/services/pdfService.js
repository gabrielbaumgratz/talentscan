const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

// Le o arquivo salvo em `caminho` e devolve o texto puro do curriculo.
// Erros daqui sao do usuario (arquivo quebrado, escaneado ou vazio), por isso levam status 4xx.
async function extrairTexto(caminho) {
  const buffer = fs.readFileSync(caminho);
  const ext = path.extname(caminho).toLowerCase();
  let texto;

  try {
    if (ext === ".pdf") {
      // copia: no Node 24 o Buffer pode vir de um bloco compartilhado, que o pdf-parse le inteiro ("bad XRef entry")
      texto = (await pdfParse(new Uint8Array(buffer))).text;
    } else if (ext === ".docx") {
      texto = (await mammoth.extractRawText({ buffer })).value;
    } else {
      throw Object.assign(new Error("Formato não suportado"), { status: 400 });
    }
  } catch (erro) {
    if (erro.status) throw erro;
    // arquivo quebrado: erro do usuario, nao do servidor
    throw Object.assign(new Error("Não consegui abrir esse arquivo. Ele pode estar corrompido."), { status: 422 });
  }

  texto = (texto || "").trim();

  if (texto.length < 50) {
    throw Object.assign(
      new Error("Não consegui ler texto nesse arquivo. Ele pode ser uma imagem escaneada ou estar vazio."),
      { status: 422 }
    );
  }

  return texto;
}

module.exports = extrairTexto;
