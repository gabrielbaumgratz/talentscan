import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { getUser, getToken } from "../lib";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Progress from "../pages/Progress";
import ClassificacaoCompatibilidade from "../pages/ClassificacaoCompatibilidade";
import Profile from "../pages/Profile";
import Historico from "../pages/Historico";
import CriadorCurriculo from "../pages/CriadorCurriculo";
import Footer from "../components/Footer";

// páginas que dependem da conta mandam para o login em vez de mostrar uma tela vazia
// sessão antiga (só o usuário salvo, sem token) também cai aqui
const Privada = ({ children }) => (getUser() && getToken() ? children : <Navigate to="/login" replace />);

// Todas as rotas do app. As privadas passam por <Privada>.
function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Privada><Dashboard /></Privada>} />
        <Route path="/progress" element={<Privada><Progress /></Privada>} />
        <Route path="/classificacao-compatibilidade" element={<Privada><ClassificacaoCompatibilidade /></Privada>} />
        <Route path="/profile" element={<Privada><Profile /></Privada>} />
        <Route path="/historico" element={<Privada><Historico /></Privada>} />
        <Route path="/criador-cv" element={<Privada><CriadorCurriculo /></Privada>} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default AppRoutes;