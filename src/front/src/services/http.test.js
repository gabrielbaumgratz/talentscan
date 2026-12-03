import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiFetch, readJson } from "./http";

const resposta = (status, body) => new Response(JSON.stringify(body), { status });

describe("apiFetch", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => resposta(200, {})));
  });

  it("manda o token salvo no header Authorization", async () => {
    localStorage.setItem("token", "abc");
    await apiFetch("/api/x");
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toMatch(/\/api\/x$/);
    expect(opts.headers.Authorization).toBe("Bearer abc");
  });

  it("não manda header sem token", async () => {
    await apiFetch("/api/x");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });
});

describe("readJson", () => {
  it("devolve o json quando ok", async () => {
    await expect(readJson(resposta(200, { a: 1 }), "falhou")).resolves.toEqual({ a: 1 });
  });

  it("usa a mensagem do backend (erro ou message)", async () => {
    await expect(readJson(resposta(400, { erro: "ruim" }), "falhou")).rejects.toThrow("ruim");
    await expect(readJson(resposta(400, { message: "ruim2" }), "falhou")).rejects.toThrow("ruim2");
  });

  it("usa a mensagem padrão quando a resposta não é json", async () => {
    await expect(readJson(new Response("<html>", { status: 502 }), "falhou")).rejects.toThrow("falhou (servidor respondeu 502)");
  });

  it("em 401 com sessão ativa limpa tudo e vai pro login", async () => {
    localStorage.setItem("token", "velho");
    localStorage.setItem("user", "{}");
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });

    await expect(readJson(resposta(401, { erro: "Sessão expirada" }), "falhou")).rejects.toThrow("Sessão expirada");

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login");
  });

  it("em 401 sem sessão (login errado) não redireciona", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    await expect(readJson(resposta(401, { message: "Email ou senha incorretos" }), "falhou")).rejects.toThrow("Email ou senha incorretos");
    expect(assign).not.toHaveBeenCalled();
  });

  it("401 do próprio login não derruba a sessão nem redireciona", async () => {
    localStorage.setItem("token", "velho");
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    const resp = { ok: false, status: 401, url: "http://x/api/auth/login", json: async () => ({ message: "Email ou senha incorretos" }) };

    await expect(readJson(resp, "falhou")).rejects.toThrow("Email ou senha incorretos");
    expect(assign).not.toHaveBeenCalled();
    expect(localStorage.getItem("token")).toBe("velho");
  });

  it("401 com usuário salvo mas sem token também limpa e redireciona", async () => {
    localStorage.setItem("user", "{\"_id\":\"1\"}");
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    await expect(readJson(resposta(401, { erro: "Faça login" }), "falhou")).rejects.toThrow("Faça login");
    expect(assign).toHaveBeenCalledWith("/login");
  });
});
