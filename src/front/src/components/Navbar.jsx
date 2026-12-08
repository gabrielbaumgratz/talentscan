import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Moon, Sun, LogOut } from "lucide-react";
import Swal from "sweetalert2";
import { getUser, alertTheme, getTheme, setTheme, clearSession } from "../lib";
import Logo from "./Logo";
import "./Navbar.css";

// Barra do topo. Links mudam conforme o usuario esta logado ou nao; tambem tem troca de tema e sair.
function Navbar() {
  const navigate = useNavigate();
  const user = getUser();
  const [theme, setThemeState] = useState(getTheme);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setThemeState(next);
  };

  // Pede confirmacao antes de sair
  const handleLogout = async () => {
    const result = await Swal.fire(alertTheme({
      title: "Sair da conta?",
      text: "Você será desconectado desta sessão.",
      showCancelButton: true,
      confirmButtonText: "Sair",
      cancelButtonText: "Cancelar"
    }));

    if (!result.isConfirmed) return;

    clearSession();
    navigate("/");
    window.location.reload();
  };

  return (
    <header className="navbar-wrap no-print">
      <nav className="navbar" aria-label="Principal">
        <Link to="/" className="logo" aria-label="TalentScan, início">
          <Logo size={34} />
        </Link>

        <div className="nav-links">
          {!user ? (
            <>
              <NavLink to="/" end>Início</NavLink>
              <NavLink to="/login">Entrar</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/historico">Histórico</NavLink>
              <NavLink to="/progress">Progresso</NavLink>
              <NavLink to="/classificacao-compatibilidade">Vagas</NavLink>
              <NavLink to="/criador-cv">Criar currículo</NavLink>
              <NavLink to="/profile">Perfil</NavLink>
            </>
          )}

          {!user ? (
            <Link to="/register" className="nav-cta">Criar conta</Link>
          ) : (
            <>
              <Link to="/dashboard" className="nav-cta">Analisar</Link>
              <button type="button" className="nav-out" onClick={handleLogout} aria-label="Sair da conta" title="Sair"><LogOut size={18} /></button>
            </>
          )}

          <span className="nav-sep" aria-hidden="true" />
          <button type="button" className="theme-btn" onClick={toggleTheme}
            aria-label={theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
