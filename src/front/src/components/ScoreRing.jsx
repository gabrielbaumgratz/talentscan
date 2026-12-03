// Anel de nota (0 a 100) usado no relatorio e na compatibilidade.
// O arco anima ate o valor e a cor muda pela faixa: alta, media ou baixa.
import { useId } from "react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { Counter, ease } from "./ui";

// Anel de nota (0 a 100). A cor muda conforme a faixa.
const cor = (v) => (v >= 75 ? ["#2fbf4f", "#c6f432"] : v >= 50 ? ["#ff6a2b", "#ff2d87"] : ["#e11d48", "#ff9a3c"]);

export default function ScoreRing({ value = 0, size = 132, label = true, suffix = "" }) {
  const id = useId();
  const reduce = useReducedMotion();
  const r = 46;
  const c = 2 * Math.PI * r;
  const [a, b] = cor(value);

  return (
    <div className="score-ring" style={{ width: size, height: size }} role="img" aria-label={`Nota ${value} de 100`}>
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="110" y2="110" gradientUnits="userSpaceOnUse">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r={r} className="sr-bg" />
        <Motion.circle
          cx="55" cy="55" r={r} className="sr-fg" stroke={`url(#${id})`} strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - value / 100) : c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 1.2, ease }}
        />
      </svg>
      <div className="sr-num">
        <strong><Counter to={value} suffix={suffix} /></strong>
        {label && <span>/100</span>}
      </div>
    </div>
  );
}
