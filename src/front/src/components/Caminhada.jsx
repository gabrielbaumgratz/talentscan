import "./Caminhada.css";

// Cenario da espera: um bichinho leva o curriculo pela rua, em loop. Decorativo (SVG + CSS).

// Um trecho de rua com 560 de largura; desenhado duas vezes para o loop emendar
const Trecho = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <path className="predio" d="M20 140V70h60v70zM96 140V44h48v96zM214 140V84h72v56zM330 140V56h54v84zM452 140V78h66v62z" />
    <path className="janela" d="M32 82h12v12H32zM56 82h12v12H56zM108 58h10v12h-10zM108 82h10v12h-10zM226 96h12v12h-12zM262 96h12v12h-12zM342 70h10v12h-10zM362 70h10v12h-10zM466 92h12v12h-12z" />
    <path className="poste" d="M178 140V76q0-12 14-12M424 140V76q0-12 14-12" />
    <circle className="luz" cx="194" cy="66" r="5" />
    <circle className="luz" cx="440" cy="66" r="5" />
  </g>
);

export default function Caminhada() {
  return (
    <svg className="caminhada" viewBox="0 0 560 180" aria-hidden="true">
      <g className="cidade">
        <Trecho x={0} />
        <Trecho x={560} />
      </g>
      <path className="chao" d="M0 141h560" />
      <path className="faixa-rua" d="M0 164h600" />

      <ellipse className="sombra" cx="280" cy="143" rx="30" ry="4" />
      <path className="perna" d="M270 118v22h9" />
      <path className="perna outra" d="M288 118v22h9" />
      <g className="corpo">
        <rect className="pele" x="252" y="66" width="52" height="58" rx="26" />
        <circle fill="#fff" cx="283" cy="86" r="7" />
        <circle fill="#fff" cx="298" cy="86" r="6" />
        <circle fill="#1b1020" cx="285" cy="87" r="3" />
        <circle fill="#1b1020" cx="299" cy="87" r="3" />
        <path className="boca" d="M286 100q6 5 11 0" />
        <g transform="translate(2 10) rotate(8 313 103)">
          <rect className="folha-cv" x="297" y="84" width="32" height="42" rx="3" />
          <path className="linhas" d="M303 93h14M303 101h20M303 108h20M303 115h12" />
        </g>
        <path className="braco" d="M270 102q14 16 32 8" />
      </g>
    </svg>
  );
}
