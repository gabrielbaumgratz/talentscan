// Helpers de rede: apiFetch (fetch com o token) e readJson (le a resposta e trata erros).
import API_URL from "./api";
import { getToken, getUser, clearSession } from "../lib";

// fetch para a API com o token da sessão. Aceita caminho ("/api/...") ou URL completa.
export function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(path.startsWith("http") ? path : `${API_URL}${path}`, { ...options, headers });
}

// Lê a resposta da API e lança Error com a mensagem do backend (erro ou message).
export async function readJson(response, fallbackMessage) {
  let data = null;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      response.ok
        ? "Resposta inesperada do servidor."
        : `${fallbackMessage} (servidor respondeu ${response.status}).`
    );
  }

  if (!response.ok) {
    // sessão expirada ou token inválido: limpa e manda para o login.
    // O próprio login responde 401 para senha errada, e aí a mensagem precisa aparecer.
    const ehLogin = String(response.url || "").includes("/api/auth/login");
    if (response.status === 401 && !ehLogin && (getToken() || getUser())) {
      clearSession();
      window.location.assign("/login");
    }
    throw new Error(data?.erro || data?.message || fallbackMessage);
  }

  return data;
}
