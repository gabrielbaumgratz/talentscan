// Chamada da IA que melhora o texto no criador de curriculo.
import { apiFetch, readJson } from "./http";

export const aprimorarTextoComIA = async (texto, contexto) => {
  const response = await apiFetch("/api/aprimorar-texto", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texto, contexto })
  });

  const data = await readJson(response, "Erro ao aprimorar texto");
  return data.textoAprimorado;
};
