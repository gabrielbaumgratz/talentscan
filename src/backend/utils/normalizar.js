// A IA devolve JSON "quase" no formato pedido. Estas funcoes garantem o formato que o banco espera:
// listas so de texto, notas inteiras entre 0 e 100 e textos sempre string.
const lista = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
// Converte para inteiro entre 0 e 100 (valor invalido vira 0)
const nota = (v) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
};

// A IA pode devolver campos faltando ou fora de faixa: garante o formato salvo no banco
function normalizarAnalise(a = {}) {
  return {
    nota: nota(a.nota),
    pontosFortes: lista(a.pontosFortes),
    pontosFracos: lista(a.pontosFracos),
    sugestoes: lista(a.sugestoes)
  };
}

module.exports = { normalizarAnalise, lista, nota };

const texto = (v, padrao = "") => (typeof v === "string" ? v : padrao);

// Formato da classificacao profissional do curriculo
function normalizarClassificacao(c = {}) {
  return {
    areaPrincipal: texto(c.areaPrincipal, "Não identificada"),
    nivelProfissional: texto(c.nivelProfissional, "Não identificado"),
    tecnologiasPrincipais: lista(c.tecnologiasPrincipais),
    hardSkills: lista(c.hardSkills),
    softSkills: lista(c.softSkills),
    pontuacaoGeral: nota(c.pontuacaoGeral),
    pontosFortes: lista(c.pontosFortes),
    pontosFracos: lista(c.pontosFracos),
    sugestoesMelhoria: lista(c.sugestoesMelhoria),
    resumoProfissional: texto(c.resumoProfissional)
  };
}

// Formato de uma vaga gerada
function normalizarVaga(v = {}) {
  return {
    titulo: texto(v.titulo, "Vaga"),
    descricao: texto(v.descricao),
    responsabilidades: lista(v.responsabilidades),
    requisitosObrigatorios: lista(v.requisitosObrigatorios),
    requisitosDesejaveis: lista(v.requisitosDesejaveis),
    tecnologias: lista(v.tecnologias),
    softSkills: lista(v.softSkills)
  };
}

// Formato do resultado de compatibilidade curriculo x vaga
function normalizarCompatibilidade(c = {}) {
  return {
    porcentagemCompatibilidade: nota(c.porcentagemCompatibilidade),
    pontosCompativeis: lista(c.pontosCompativeis),
    pontosAusentes: lista(c.pontosAusentes),
    pontosParcialmenteCompativeis: lista(c.pontosParcialmenteCompativeis),
    justificativaNota: texto(c.justificativaNota),
    recomendacaoFinal: texto(c.recomendacaoFinal),
    sugestoesMelhoria: lista(c.sugestoesMelhoria)
  };
}

module.exports.normalizarClassificacao = normalizarClassificacao;
module.exports.normalizarVaga = normalizarVaga;
module.exports.normalizarCompatibilidade = normalizarCompatibilidade;
