// Funcoes de apoio: sessao do usuario (localStorage) e tema.
// O token JWT fica separado do objeto do usuario.
export function getToken() {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

// Guarda quem logou e o token que a API devolveu
export function saveSession(user, token) {
  localStorage.setItem("user", JSON.stringify(user));
  if (token) localStorage.setItem("token", token);
}

// Sair da conta: apaga usuario e token
export function clearSession() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
}

// Usuario salvo no login (ou null). Aguenta JSON quebrado no storage.
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

const cssVar = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

// Opções do SweetAlert2 acompanhando o tema atual (claro/escuro)
export function alertTheme(extra = {}) {
  return {
    background: cssVar("--surface", "#0f1722"),
    color: cssVar("--ink", "#eaf1f6"),
    confirmButtonColor: cssVar("--accent", "#a1ffcb"),
    cancelButtonColor: cssVar("--surface-2", "#172230"),
    ...extra
  };
}

// Tema atual: "light" ou "dark" (fica no atributo data-theme do <html>)
export function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

// Troca o tema e lembra a escolha
export function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // sem armazenamento: o tema vale só nesta sessão
  }
}
