import { useState, useRef } from "react";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import Navbar from "../components/Navbar";
import Report from "../components/Report";
import Recentes from "../components/Recentes";
import { apiFetch, readJson } from "../services/http";
import { alertTheme } from "../lib";
import { Words } from "../components/ui";
import "./Dashboard.css";

// Pesos iguais aos pedidos a IA em services/iaService.js
const criterios = [
  ["Experiência", 35, "O que você fez, com qual ferramenta e com que resultado."],
  ["Clareza", 25, "Objetivo fácil de achar, frases diretas e português correto."],
  ["Palavras-chave", 20, "Competências da área citadas dentro de um contexto."],
  ["Organização", 20, "Seções claras, datas e contatos."]
];

// Tela principal: envio do curriculo (arrastar ou escolher), analise pela IA e relatorio.
function Dashboard() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [analise, setAnalise] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);

  // So aceita PDF ou DOCX (o servidor confere de novo)
  const aceitar = (f) => {
    if (!f) return;
    if (!/\.(pdf|docx)$/i.test(f.name)) {
      Swal.fire(alertTheme({ icon: "warning", title: "Formato não aceito", text: "Envie um arquivo PDF ou DOCX." }));
      return;
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    aceitar(e.dataTransfer.files[0]);
  };

  const reset = () => { setAnalise(null); setFile(null); };

  // Envia o arquivo como multipart; o servidor sabe quem e pelo token
  const handleUpload = async () => {
    if (!file) {
      return Swal.fire(alertTheme({ icon: "warning", title: "Nenhum arquivo", text: "Escolha um PDF ou DOCX primeiro." }));
    }

    const fd = new FormData();
    fd.append("curriculo", file);

    try {
      setLoading(true);
      const res = await apiFetch("/api/upload", { method: "POST", body: fd });
      const data = await readJson(res, "Não foi possível analisar o currículo");
      setAnalise(data.analise);
    } catch (erro) {
      Swal.fire(alertTheme({ icon: "error", title: "A análise falhou", text: erro.message }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="no-print"><Navbar /></div>

      <main>
        {!analise && !loading && (
          <>
            <header className="page-title">
              <Words text="Analisar currículo" />
              <p>Envie o arquivo e receba uma nota, o que está bom e o que corrigir.</p>
            </header>

            <div className="page-body dash">
              <div
                className={`dropzone ${dragActive ? "dragging" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <input ref={inputRef} type="file" accept=".pdf,.docx" hidden
                  onChange={(e) => aceitar(e.target.files[0])} />

                <span className="icon-chip drop-ico">{file ? <FileText size={28} aria-hidden="true" /> : <UploadCloud size={28} aria-hidden="true" />}</span>
                <p className="drop-file">{file ? file.name : "Arraste o currículo para cá"}</p>
                <p className="muted drop-hint">{file ? "Pronto para analisar." : "PDF ou DOCX, até 5 MB"}</p>

                <div className="drop-actions">
                  <button type="button" className="btn btn-quiet" onClick={() => inputRef.current.click()}>
                    {file ? "Trocar arquivo" : "Escolher arquivo"}
                  </button>
                  <button type="button" className="btn btn-accent" onClick={handleUpload} disabled={!file}>
                    Analisar
                  </button>
                </div>
              </div>

              <aside className="dash-side">
                <section className="panel criterios" aria-labelledby="crit-h">
                  <h2 id="crit-h">Como a nota é calculada</h2>
                  <dl>
                    {criterios.map(([nome, pontos, texto]) => (
                      <div key={nome}>
                        <dt>{nome} <span>{pontos} pontos</span></dt>
                        <dd>{texto}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <Recentes />
              </aside>
            </div>
          </>
        )}

        {loading && (
          <section className="scanning" aria-live="polite">
            <Loader2 size={36} className="spin" aria-hidden="true" />
            <h1>Analisando seu currículo…</h1>
            <p className="muted">Leva alguns segundos.</p>
          </section>
        )}

        {analise && !loading && (
          <div className="page-body result">
            <Report analise={analise} nome={file?.name} onReset={reset} />
          </div>
        )}
      </main>

          </>
  );
}

export default Dashboard;
