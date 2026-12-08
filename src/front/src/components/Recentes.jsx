import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { buscarCurriculosPagina } from "../services/compatibilidadeService";
import { getUser } from "../lib";

// Ultimas analises do usuario (dados reais), com atalho para o historico.
export default function Recentes() {
  const id = getUser()?._id;
  const [dados, setDados] = useState(null);

  useEffect(() => {
    if (!id) return;
    buscarCurriculosPagina(id, 1, 4).then(setDados).catch(() => setDados({ items: [], total: 0 }));
  }, [id]);

  return (
    <section className="panel recentes" aria-labelledby="rec-h">
      <h2 id="rec-h">Últimas análises</h2>
      {!dados && <p className="muted">Carregando…</p>}
      {dados?.items?.length === 0 && <p className="muted">Nenhuma ainda. A primeira aparece aqui assim que você analisar um currículo.</p>}
      {dados?.items?.length > 0 && (
        <>
          <ul>
            {dados.items.map((a) => (
              <li key={a._id}>
                <span>
                  {a.nomeArquivo}
                  <small>{new Date(a.data).toLocaleDateString("pt-BR")}</small>
                </span>
                <strong>{a.analise?.nota ?? 0}</strong>
              </li>
            ))}
          </ul>
          <Link to="/historico">Ver as {dados.total} no histórico</Link>
        </>
      )}
    </section>
  );
}
