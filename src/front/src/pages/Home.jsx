import { Link, Navigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowRight, Gauge, ListChecks, Briefcase } from "lucide-react";
import Navbar from "../components/Navbar";
import { ease } from "../components/ui";
import { getUser } from "../lib";
import "./Home.css";

// Os tres beneficios mostrados na pagina inicial
const ganhos = [
  { icon: Gauge, titulo: "Nota de 0 a 100", texto: "Clareza, experiência, palavras-chave e organização." },
  { icon: ListChecks, titulo: "O que corrigir", texto: "Pontos fortes, fracos e sugestões diretas." },
  { icon: Briefcase, titulo: "Compatibilidade com vagas", texto: "Compare o currículo com uma vaga e veja o que falta." }
];

// Animacao de entrada (sobe e aparece) com atraso para escalonar os elementos
const entra = (delay) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease }
});

// Pagina inicial (so para quem nao esta logado). Quem tem conta vai direto para o dashboard.
function Home() {
  // quem já tem conta vai direto para o que importa
  if (getUser()) return <Navigate to="/dashboard" replace />;

  return (
    <>
      <Navbar />

      <main className="home">
        <section className="hero">
          <Motion.h1 {...entra(0)}>
            Descubra o que o <span className="grad-text">recrutador vê</span> no seu currículo.
          </Motion.h1>
          <Motion.p className="hero-lead" {...entra(0.1)}>
            Envie um PDF ou DOCX e receba a nota, os pontos fortes e o que corrigir.
          </Motion.p>
          <Motion.div className="hero-cta" {...entra(0.2)}>
            <Link to="/register" className="btn btn-lg">
              Criar conta grátis <ArrowRight size={18} className="arr" aria-hidden="true" />
            </Link>
            <Link to="/login" className="btn btn-quiet btn-lg">Já tenho conta</Link>
          </Motion.div>
        </section>

        <Motion.ul className="ganhos" {...entra(0.3)}>
          {ganhos.map(({ icon: Icon, titulo, texto }) => (
            <li key={titulo}>
              <span className="icon-chip"><Icon size={20} aria-hidden="true" /></span>
              <div>
                <h2>{titulo}</h2>
                <p className="muted">{texto}</p>
              </div>
            </li>
          ))}
        </Motion.ul>
      </main>
    </>
  );
}

export default Home;
