import { useState, useRef } from "react";
import { UploadCloud, FileText, ScanSearch, Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import Navbar from "../components/Navbar";
import Report from "../components/Report";
import { apiFetch, readJson } from "../services/http";
import { alertTheme } from "../lib";
import { Words } from "../components/ui";
import "./Dashboard.css";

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
            </header>

            <div className="page-body">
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
                    <UploadCloud size={18} aria-hidden="true" />{file ? "Trocar arquivo" : "Escolher arquivo"}
                  </button>
                  <button type="button" className="btn btn-accent" onClick={handleUpload} disabled={!file}>
                    <ScanSearch size={18} aria-hidden="true" />Analisar
                  </button>
                </div>
              </div>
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
