import Link from "next/link";
import { redirect } from "next/navigation";
import "@/components/ani/ani.css";
import { archivo } from "@/components/ani/fonte";
import Marca from "@/components/ani/Marca";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { buscarOfertas } from "@/lib/ofertas/buscar";
import { economia, periodo, reais } from "@/lib/ofertas/padrao";
import { criarClienteServidor } from "@/lib/supabase/server";
import { iniciarAssinatura } from "./actions";

export const metadata = { title: "Assinar | NutriX" };

export default async function Assinar({ searchParams }: { searchParams: Promise<{ cancelado?: string; plano?: string }> }) {
  const { cancelado, plano } = await searchParams;
  // Fase de testes: sem cobrança, segue direto para a área do usuário.
  if (!PAGAMENTO_ATIVO) redirect("/app");
  const supabase = await criarClienteServidor();
  const { data: ativa } = await supabase.rpc("assinatura_ativa");
  if (ativa) redirect("/app");

  const ofertas = await buscarOfertas();
  const escolhida = ofertas.find((o) => o.id === plano) ?? ofertas.find((o) => o.destaque) ?? ofertas[0];

  return (
    <div className={`ani ${archivo.variable}`}>
      <main className="ani-simples ani-assinar">
        <Link href="/" aria-label="Voltar para o início"><Marca /></Link>
        <h1>Confirme seu plano</h1>
        {cancelado && <p className="alerta">O pagamento não foi concluído e nada foi cobrado. Você pode tentar de novo quando quiser.</p>}
        <form action={iniciarAssinatura}>
          <fieldset>
            <legend className="sr-only">Plano</legend>
            {ofertas.map((o) => {
              const eco = economia(o, ofertas);
              return (
                <label key={o.id}>
                  <input type="radio" name="plano" value={o.id} defaultChecked={o.id === escolhida?.id} required />
                  <span><strong>{o.nome}</strong>{eco && <small>economize {reais(eco.centavos)}</small>}</span>
                  <span className="valor"><strong>{reais(o.precoCentavos)}</strong><small>{periodo(o)}</small></span>
                </label>
              );
            })}
          </fieldset>
          <button className="ani-botao">Ir para o pagamento</button>
        </form>
        <p className="fim">Pagamento processado pela Stripe. A assinatura se renova automaticamente no fim de cada período, até você cancelar na sua área.</p>
      </main>
    </div>
  );
}
