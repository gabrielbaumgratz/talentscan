import { describe, it, expect } from "vitest";
import { getUser, getToken, saveSession, clearSession } from "./lib";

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
