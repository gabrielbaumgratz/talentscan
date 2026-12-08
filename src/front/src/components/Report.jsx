import { motion as Motion } from "framer-motion";
import Swal from "sweetalert2";
import { Copy, Printer, RotateCcw, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";
import ScoreRing from "./ScoreRing";
import { ease } from "./ui";
import { alertTheme } from "../lib";
import "./Report.css";

// Frase curta de acordo com a nota
const veredito = (nota) =>
  nota >= 75 ? "Competitivo, faltam só ajustes finos"
  : nota >= 50 ? "Boa base, com trechos a cortar"
  : "Precisa de revisão antes de enviar";

// Bloco de lista do relatorio (pontos fortes, fracos ou sugestoes)
const Lista = ({ titulo, itens, vazio, className, icon: Icon, i = 0 }) => (
  <Motion.section className={`rep-list ${className}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7, delay: 0.15 + i * 0.1, ease }}>
    <h3><span className="rep-ico"><Icon size={18} aria-hidden="true" /></span>{titulo}</h3>
    <ul>
      {itens?.length > 0 ? itens.map((item, i) => <li key={i}>{item}</li>) : <li className="muted">{vazio}</li>}
    </ul>
  </Motion.section>
);

// Relatorio de uma analise: nota, veredito e as tres listas. Tambem copia e imprime.
export default function Report({ analise, nome, onReset }) {
  const nota = analise?.nota ?? 0;

  const copiar = async () => {
    const bloco = (t, l = []) => `${t}\n${l.map((i) => `- ${i}`).join("\n")}`;
    const texto = [
      `Nota: ${nota}/100`,
      bloco("Pontos fortes", analise?.pontosFortes),
      bloco("Pontos fracos", analise?.pontosFracos),
      bloco("Sugestões", analise?.sugestoes)
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(texto);
      Swal.fire(alertTheme({ icon: "success", title: "Copiado", timer: 1500, showConfirmButton: false }));
    } catch {
      Swal.fire(alertTheme({ icon: "error", title: "Não foi possível copiar" }));
    }
  };

  return (
    <article className="report" id="relatorio-pdf">
      <header className="rep-head">
        <ScoreRing value={nota} size={140} />
        <div className="rep-verdict">
          {nome && <p className="muted">{nome}</p>}
          <h2>{veredito(nota)}</h2>
                  </div>
        <div className="rep-actions no-print">
          <button type="button" className="btn btn-quiet" onClick={copiar}><Copy size={16} aria-hidden="true" />Copiar</button>
          <button type="button" className="btn btn-quiet" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Imprimir</button>
          {onReset && <button type="button" className="btn" onClick={onReset}><RotateCcw size={16} aria-hidden="true" />Analisar outro</button>}
        </div>
      </header>

      <div className="rep-grid">
        <Lista titulo="O que funciona" itens={analise?.pontosFortes} vazio="Nenhum ponto forte apontado." className="good" icon={CheckCircle2} i={0} />
        <Lista titulo="O que pesa contra" itens={analise?.pontosFracos} vazio="Nenhum ponto fraco apontado." className="bad" icon={AlertTriangle} i={1} />
        <Lista titulo="Como corrigir" itens={analise?.sugestoes} vazio="Nenhuma sugestão." className="todo" icon={Lightbulb} i={2} />
      </div>
    </article>
  );
}
