// Chamadas de curriculos, classificacao, vagas e compatibilidade (todas autenticadas via apiFetch).
import { apiFetch, readJson } from "./http";

const postJson = async (path, payload, fallback) => {
  const res = await apiFetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return readJson(res, fallback);
};

export async function buscarCurriculos(userId) {
  const res = await apiFetch(`/api/analises/${userId}`);
  return readJson(res, "Erro ao buscar currículos");
}

export async function buscarClassificacoes(userId) {
  const res = await apiFetch(`/api/classificacao/historico/${userId}`);
  return readJson(res, "Erro ao buscar classificações");
}

export async function analisarClassificacao(formData) {
  const res = await apiFetch("/api/classificacao/analisar", {
    method: "POST",
    body: formData
  });

  return readJson(res, "Erro ao classificar currículo");
}

export async function gerarVaga(payload) {
  return postJson("/api/vagas/gerar", payload, "Erro ao gerar vaga");
}

export async function analisarCompatibilidade(payload) {
  return postJson("/api/compatibilidade/analisar", payload, "Erro ao analisar compatibilidade");
}

export async function buscarCurriculosPagina(userId, page = 1, limit = 10) {
  const res = await apiFetch(`/api/analises/${userId}?page=${page}&limit=${limit}`);
  return readJson(res, "Erro ao buscar currículos");
}
