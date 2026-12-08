import Navbar from "./Navbar";
import { Words } from "./ui";
import "../pages/Auth.css";

// Moldura das telas de login e cadastro: o que voce ganha a esquerda, formulario a direita.
export default function AuthLayout({ titulo, texto, children }) {
  return (
    <>
      <Navbar />
      <main className="auth">
        <div className="auth-card">
          <aside className="auth-side">
            <h2>Seu currículo, lido como um recrutador lê</h2>
            <div className="auth-sample" aria-hidden="true">
              <p className="auth-score"><strong>83</strong> de 100</p>
              <p><b>Funciona</b> Resultados medidos em números</p>
              <p><b>Pesa contra</b> Resumo genérico</p>
              <p><b>Corrigir</b> Abra o resumo com o cargo que você busca</p>
            </div>
            <p className="auth-note">Exemplo ilustrativo de um relatório.</p>
          </aside>
          <section className="auth-main">
            <Words text={titulo} />
            <p className="muted">{texto}</p>
            {children}
          </section>
        </div>
      </main>
    </>
  );
}
