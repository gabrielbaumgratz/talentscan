import { describe, it, expect } from "vitest";
import { getUser, getToken, saveSession, clearSession, limparSessaoInvalida } from "./lib";

describe("sessão", () => {
  it("salva e lê usuário e token", () => {
    saveSession({ _id: "1", name: "Seu nome" }, "tok");
    expect(getUser()).toEqual({ _id: "1", name: "Seu nome" });
    expect(getToken()).toBe("tok");
  });

  it("clearSession apaga os dois", () => {
    saveSession({ _id: "1" }, "tok");
    clearSession();
    expect(getUser()).toBeNull();
    expect(getToken()).toBeNull();
  });

  it("getUser aguenta json quebrado", () => {
    localStorage.setItem("user", "{quebrado");
    expect(getUser()).toBeNull();
  });
});

describe("limparSessaoInvalida", () => {
  const jwt = (exp) => `x.${btoa(JSON.stringify({ exp }))}.y`;
  const salvar = (token) => {
    localStorage.setItem("user", "{}");
    if (token) localStorage.setItem("token", token);
    limparSessaoInvalida();
    return localStorage.getItem("user");
  };

  it("apaga usuario sem token e token vencido, mantem sessao valida", () => {
    expect(salvar(null)).toBeNull();
    expect(salvar(jwt(1))).toBeNull();
    expect(salvar(jwt(Date.now() / 1000 + 60))).toBe("{}");
  });
});
