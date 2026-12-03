import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

vi.mock("../services/authService", () => ({ loginUser: vi.fn() }));
vi.mock("sweetalert2", () => ({ default: { fire: vi.fn() } }));
vi.mock("../components/Navbar", () => ({ default: () => null }));

import Swal from "sweetalert2";
import { loginUser } from "../services/authService";
import Login from "./Login";

const abrir = () => render(<MemoryRouter><Login /></MemoryRouter>);

describe("Login", () => {
  beforeEach(() => vi.clearAllMocks());

  it("salva usuário e token ao entrar", async () => {
    loginUser.mockResolvedValue({ user: { _id: "1", name: "Seu nome" }, token: "tok" });
    abrir();

    await userEvent.type(screen.getByLabelText("Email"), "usuario@exemplo.com");
    await userEvent.type(screen.getByLabelText("Senha"), "abc123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(localStorage.getItem("token")).toBe("tok"));
    expect(loginUser).toHaveBeenCalledWith({ email: "usuario@exemplo.com", password: "abc123" });
    expect(JSON.parse(localStorage.getItem("user")).name).toBe("Seu nome");
  });

  it("mostra o erro do servidor e não salva sessão", async () => {
    loginUser.mockRejectedValue(new Error("Email ou senha incorretos"));
    abrir();

    await userEvent.type(screen.getByLabelText("Email"), "usuario@exemplo.com");
    await userEvent.type(screen.getByLabelText("Senha"), "errada1");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => expect(Swal.fire).toHaveBeenCalled());
    expect(Swal.fire.mock.calls[0][0].text).toBe("Email ou senha incorretos");
    expect(localStorage.getItem("token")).toBeNull();
  });
});
