// Integracao com o Gemini (IA do Google).
// Cada funcao exportada monta um prompt, pede JSON de volta e devolve o objeto.
// Se a IA falhar, lanca erro com status 502/503 (nada e salvo com nota zero de mentira).
require("dotenv").config({ quiet: true });
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "sem-chave");
// O Google troca e aposenta modelos. Pode ser sobrescrito com GEMINI_MODEL no .env.
const MODELO_PADRAO = "gemini-2.5-flash";
// Modelo em uso e se ja tentamos descobrir outro (so tenta uma vez por execucao)
let modeloEscolhido = process.env.GEMINI_MODEL || MODELO_PADRAO;
let descobriu = Boolean(process.env.GEMINI_MODEL);

// Cria um erro com status HTTP para o errorHandler responder certo
function erroIA(message, status = 502) {
  return Object.assign(new Error(message), { status });
}

// A IA as vezes embrulha o JSON em ```json ... ``` ou escreve texto em volta; isso limpa e converte.
function extrairJson(texto) {
  let resposta = texto.replace(/```json/g, "").replace(/```/g, "").trim();
  const jsonMatch = resposta.match(/\{[\s\S]*\}/);

  if (jsonMatch) {
    resposta = jsonMatch[0];
  }

  return JSON.parse(resposta);
}

// Dentre os modelos que a chave enxerga, prefere um "flash" estavel (sem lite/preview/exp)
function escolherModelo(modelos = []) {
  const ok = modelos
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => String(m.name).replace(/^models\//, ""))
    .filter((n) => /^gemini-/.test(n) && !/(image|tts|audio|live|embedding|thinking|vision|robotics)/.test(n));

  const flash = ok.filter((n) => n.includes("flash"));
  const estavel = flash.filter((n) => !/(lite|preview|exp|latest)/.test(n));
  const pool = estavel.length ? estavel : flash.length ? flash : ok;

  // versao mais nova primeiro (ex.: gemini-3.5-flash antes de gemini-2.5-flash)
  const versao = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1]) || 0;
  return [...pool].sort((a, b) => versao(b) - versao(a))[0] || null;
}

// Pergunta ao Google quais modelos a chave consegue usar
async function listarModelos() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${process.env.GEMINI_API_KEY}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return (await resp.json()).models || [];
}

// Traduz o erro do SDK numa mensagem que diz o que fazer
function traduzirErro(erro) {
  const msg = String(erro?.message || erro);
  if (/API key not valid|API_KEY_INVALID|API key expired/i.test(msg)) return "Chave do Gemini inválida. Confira GEMINI_API_KEY no .env.";
  if (/\b(403)\b|PERMISSION_DENIED/i.test(msg)) return "A chave do Gemini não tem permissão para esse modelo. Gere outra chave no Google AI Studio.";
  if (/\b429\b|quota|RESOURCE_EXHAUSTED/i.test(msg)) return "Limite gratuito do Gemini atingido. Espere um pouco e tente de novo.";
  if (/\b404\b|not found|no longer available/i.test(msg)) return "Modelo do Gemini indisponível. Defina GEMINI_MODEL no .env (rode npm run doctor para ver os disponíveis).";
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(msg)) return "Sem conexão com a API do Gemini. Confira sua internet.";
  if (erro instanceof SyntaxError) return "A IA devolveu uma resposta fora do formato. Tente de novo.";
  return "A IA não conseguiu processar agora. Tente novamente em instantes.";
}

// Uma chamada ao modelo atual, ja convertendo a resposta em objeto
async function chamar(prompt) {
  const model = genAI.getGenerativeModel({ model: modeloEscolhido });
  const result = await model.generateContent(prompt);
  return extrairJson(result.response.text());
}

// Chamada com protecao: se o modelo foi aposentado (404), descobre outro e tenta de novo uma vez.
// Qualquer outra falha vira uma mensagem que diz o que fazer (chave, limite, internet...).
async function gerarJson(prompt) {
  if (!process.env.GEMINI_API_KEY) {
    throw erroIA("GEMINI_API_KEY não configurada no servidor (veja o .env).", 503);
  }

  try {
    return await chamar(prompt);
  } catch (erro) {
    // modelo aposentado/inexistente: descobre um que a chave consiga usar e tenta uma vez
    if (/\b404\b|not found|no longer available/i.test(String(erro?.message)) && !descobriu) {
      descobriu = true;
      try {
        const novo = escolherModelo(await listarModelos());
        if (novo && novo !== modeloEscolhido) {
          console.warn(`Modelo ${modeloEscolhido} indisponível, usando ${novo}`);
          modeloEscolhido = novo;
          return await chamar(prompt);
        }
      } catch (e2) {
        erro = e2;
      }
    }

    console.error("Erro na IA:", String(erro?.message || erro).slice(0, 300));
    throw erroIA(traduzirErro(erro));
  }
}

// Nota de 0 a 100 + pontos fortes, fracos e sugestoes (usada na tela "Analisar currículo")
async function analisarCurriculo(texto) {
  const prompt = `
Analise o currículo abaixo como um recrutador profissional.

Considere:
- Clareza
- Experiência
- Uso de palavras-chave
- Organização
Com base nisso, atribua uma nota de 0 a 100.

Responda APENAS com JSON válido.
Sem explicações.
Sem texto antes ou depois.

Formato:
{
  "nota": number,
  "pontosFortes": [string],
  "pontosFracos": [string],
  "sugestoes": [string]
}

Curriculo:
${texto.slice(0, 15000)}
`;

  return gerarJson(prompt);
}

// Area, nivel, tecnologias e habilidades do candidato (usada na tela de Vagas)
async function classificarCurriculo(texto) {
  const prompt = `
Analise o curriculo abaixo e classifique o perfil profissional do candidato.

Responda APENAS com JSON valido.
Sem explicacoes.
Sem texto antes ou depois.

Formato:
{
  "areaPrincipal": "string",
  "nivelProfissional": "string",
  "tecnologiasPrincipais": ["string"],
  "hardSkills": ["string"],
  "softSkills": ["string"],
  "pontuacaoGeral": number,
  "pontosFortes": ["string"],
  "pontosFracos": ["string"],
  "sugestoesMelhoria": ["string"],
  "resumoProfissional": "string"
}

Regras:
- areaPrincipal deve representar a area mais provavel do candidato.
- nivelProfissional deve ser Estagio, Junior, Pleno, Senior ou Especialista.
- pontuacaoGeral deve ser um inteiro de 0 a 100.
- Use listas curtas, objetivas e baseadas no curriculo.
- Se algo nao estiver claro, aponte a ausencia nos pontos fracos.

Curriculo:
${texto.slice(0, 15000)}
`;

  return gerarJson(prompt);
}

// Gera uma vaga de exemplo para a area e o nivel escolhidos
async function gerarVaga(area, nivel) {
  const prompt = `
Gere uma vaga de emprego para a area e nivel informados.

Area: ${area}
Nivel: ${nivel}

Responda APENAS com JSON valido.
Sem explicacoes.
Sem texto antes ou depois.

Formato:
{
  "titulo": "string",
  "descricao": "string",
  "responsabilidades": ["string"],
  "requisitosObrigatorios": ["string"],
  "requisitosDesejaveis": ["string"],
  "tecnologias": ["string"],
  "nivel": "string",
  "softSkills": ["string"]
}
`;

  return gerarJson(prompt);
}

// Compara a classificacao do curriculo com uma vaga e da uma porcentagem de aderencia
async function analisarCompatibilidade(classificacao, vaga) {
  const prompt = `
Compare a classificacao do curriculo com a vaga abaixo.

A classificacao do curriculo deve ser a base principal da comparacao.
Considere area, nivel, tecnologias, hard skills, soft skills, pontos fortes e lacunas.

Responda APENAS com JSON valido.
Sem explicacoes.
Sem texto antes ou depois.

Formato:
{
  "porcentagemCompatibilidade": number,
  "pontosCompativeis": ["string"],
  "pontosAusentes": ["string"],
  "pontosParcialmenteCompativeis": ["string"],
  "justificativaNota": "string",
  "recomendacaoFinal": "string",
  "sugestoesMelhoria": ["string"]
}

Regras:
- porcentagemCompatibilidade deve ser um inteiro de 0 a 100.
- Explique a nota com base nos requisitos da vaga.
- A recomendacao final deve indicar se a aderencia e alta, media ou baixa.

Classificacao do curriculo:
${JSON.stringify(classificacao, null, 2)}

Vaga:
${JSON.stringify(vaga, null, 2)}
`;

  return gerarJson(prompt);
}

// Reescreve um trecho do curriculo (criador de curriculo) sem inventar informacao
async function aprimorarTexto(texto, contexto) {
  const prompt = `
Melhore o texto abaixo para um currículo profissional.
O texto pertence à seção: ${contexto}.
Reescreva-o de forma mais formal, impactante e profissional, corrigindo eventuais erros gramaticais e de coesão, mas mantendo a verdade e o sentido original.

Responda APENAS com JSON válido.
Sem explicações.
Sem texto antes ou depois.

Formato:
{
  "textoAprimorado": "string"
}

Texto original:
${texto}
`;

  return gerarJson(prompt);
}

module.exports = analisarCurriculo;
module.exports.analisarCurriculo = analisarCurriculo;
module.exports.classificarCurriculo = classificarCurriculo;
module.exports.gerarVaga = gerarVaga;
module.exports.analisarCompatibilidade = analisarCompatibilidade;
module.exports.aprimorarTexto = aprimorarTexto;
// Expostos so para testes e para o script doctor
module.exports._interno = { escolherModelo, traduzirErro, listarModelos };
