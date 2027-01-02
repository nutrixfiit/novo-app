"use client";

import { useActionState } from "react";
import { periodo, type Oferta } from "@/lib/ofertas/padrao";
import { salvarOferta } from "./actions";

export default function Formulario({ oferta: o }: { oferta: Oferta }) {
  const [resposta, acao, salvando] = useActionState(salvarOferta, null);
  return (
    <form action={acao} className="ani-form">
      <input type="hidden" name="id" value={o.id} />
      <label>
        Nome
        <input name="nome" defaultValue={o.nome} required maxLength={40} />
      </label>
      <label>
        Preço em reais, cobrado {periodo(o)}
        <input name="preco" defaultValue={(o.precoCentavos / 100).toFixed(2).replace(".", ",")} required inputMode="decimal" />
      </label>
      <label>
        Frase curta
        <input name="resumo" defaultValue={o.resumo} maxLength={120} />
      </label>
      <label>
        Recursos incluídos, um por linha
        <textarea name="recursos" rows={7} defaultValue={o.recursos.join("\n")} />
      </label>
      <label className="marca">
        <input type="checkbox" name="destaque" defaultChecked={o.destaque} /> Plano em destaque
      </label>
      <label className="marca">
        <input type="checkbox" name="ativo" defaultChecked={o.ativo} /> Mostrar na página
      </label>
      <button className="ani-botao" disabled={salvando}>{salvando ? "Salvando..." : "Salvar plano"}</button>
      {resposta && <p role="status" data-ok={resposta.ok}>{resposta.texto}</p>}
    </form>
  );
}
