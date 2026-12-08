import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Report from "../components/Report";
import { ease } from "../components/ui";
import { getUser } from "../lib";
import "./Home.css";

// Conteudo das secoes abaixo do topo
const passos = [
  ["Envie o arquivo", "PDF ou Word (DOCX), até 5 MB. Não precisa preencher formulário."],
  ["Leia o relatório", "Nota, o que funciona, o que pesa contra e como corrigir."],
  ["Compare com uma vaga", "Cole o anúncio e veja o que o seu currículo ainda não mostra."],
  ["Ajuste e envie de novo", "O histórico guarda cada versão e o gráfico mostra a evolução."]
];

const exemplo = {
  nota: 74,
  pontosFortes: ["Objetivo claro logo no início", "Projetos descritos com as ferramentas usadas"],
  pontosFracos: ["As experiências não mostram resultados", "O currículo não informa o nível de inglês"],
  sugestoes: ["Troque \"responsável por relatórios\" pelo que você entregou e para quem", "Se você fala inglês, informe o nível"]
};

const perguntas = [
  ["Preciso pagar?", "Não. Você cria a conta e usa sem custo."],
  ["O que acontece com o meu currículo?", "O arquivo é apagado depois da leitura. O texto extraído fica salvo na sua conta, para o histórico, e é enviado à IA do Google (Gemini) para a análise."],
  ["A nota decide se vou ser contratado?", "Não. Ela orienta a melhorar o documento e não substitui a avaliação de um recrutador."],
  ["Serve para qualquer área?", "Sim. A análise olha clareza, experiência, palavras-chave e organização em qualquer profissão."],
  ["Meu PDF é uma foto escaneada. Funciona?", "Não. O texto precisa ser selecionável. Se for uma imagem, salve de novo a partir do editor."]
];

// Animacao de entrada (sobe e aparece) com atraso para escalonar os elementos
const entra = (delay) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease }
});

// Folhas de curriculo passando devagar no fundo. Decorativo (CSS puro).
const folhas = [
  { x: "3%", s: 1, d: 110, a: -10, nota: 72 },
  { x: "15%", s: 0.7, d: 150, a: -80, nota: 58 },
  { x: "77%", s: 0.75, d: 135, a: -35, nota: 91 },
  { x: "88%", s: 1.05, d: 120, a: -75, nota: 83 }
];

function Fundo() {
  return (
    <div className="hero-bg" aria-hidden="true">
      {folhas.map((f) => (
        <div key={f.x} className="folha" style={{ left: f.x, "--s": f.s, animationDuration: `${f.d}s`, animationDelay: `${f.a}s` }}>
          <b /><i /><i /><em /><i /><i /><i /><em /><i /><i />
          <span>{f.nota}</span>
        </div>
      ))}
    </div>
  );
}

// Pagina inicial. Aberta para todos; quem ja entrou ganha atalhos para o app.
function Home() {
  const logado = Boolean(getUser());

  return (
    <>
      <Navbar />

      <main className="home">
        <div className="hero-wrap">
        <Fundo />
        <section className="hero">
          <Motion.h1 {...entra(0)}>
            Descubra o que o <span className="grad-text">recrutador vê</span> no seu currículo
          </Motion.h1>
          <Motion.p className="hero-lead" {...entra(0.1)}>
            Envie um PDF ou DOCX e receba a nota, os pontos fortes e o que corrigir.
          </Motion.p>
          <Motion.div className="hero-cta" {...entra(0.2)}>
            <Link to={logado ? "/dashboard" : "/register"} className="btn btn-lg">
              {logado ? "Analisar currículo" : "Criar conta grátis"}
            </Link>
            <Link to={logado ? "/historico" : "/login"} className="btn btn-quiet btn-lg">
              {logado ? "Ver meu histórico" : "Já tenho conta"}
            </Link>
            <a href="#como-funciona" className="hero-more">Ver como funciona</a>
          </Motion.div>
        </section>
        </div>

        <section id="como-funciona" className="bloco" aria-labelledby="como-h">
          <h2 id="como-h">Como funciona</h2>
          <ol className="passos">
            {passos.map(([titulo, texto]) => (
              <li key={titulo}>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bloco" aria-labelledby="ex-h">
          <h2 id="ex-h">Veja um relatório antes de criar a conta</h2>
          <p className="bloco-lead">Este é um exemplo com dados fictícios, no mesmo formato que você recebe.</p>
          <Report analise={exemplo} nome="curriculo-exemplo.pdf" exemplo />
        </section>

        <section className="faixa" aria-labelledby="mais-h">
          <div className="bloco faixa-grid">
            <h2 id="mais-h">Além da nota</h2>
            <div>
              <h3>Compatibilidade com vagas</h3>
              <p>Veja o que o seu perfil atende, atende em parte ou não mostra para uma vaga específica.</p>
            </div>
            <div>
              <h3>Criador de currículo</h3>
              <p>Monte o documento do zero, peça ajuda da IA para reescrever os textos e salve em PDF.</p>
            </div>
          </div>
        </section>

        <section className="bloco faq" aria-labelledby="faq-h">
          <h2 id="faq-h">Perguntas frequentes</h2>
          <div>
            {perguntas.map(([pergunta, resposta]) => (
              <details key={pergunta}>
                <summary>{pergunta}</summary>
                <p>{resposta}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bloco fecho" aria-labelledby="fim-h">
          <h2 id="fim-h">Revise antes de enviar a próxima candidatura</h2>
          <Link to={logado ? "/dashboard" : "/register"} className="btn btn-lg">
            {logado ? "Analisar currículo" : "Criar conta grátis"}
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
