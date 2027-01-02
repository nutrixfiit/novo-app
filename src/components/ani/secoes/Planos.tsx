import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { linkAssinar } from "@/lib/config";
import { economia, mesesDe, periodo, reais, type Oferta } from "@/lib/ofertas/padrao";

export default function Planos({ ofertas }: { ofertas: Oferta[] }) {
  return (
    <section id="planos" className="ani-planos" data-cena="planos">
      <header className="ani-cabeca centro">
        <h2 data-titulo>Comece a construir sua melhor versão.</h2>
        <p className="ani-lead" data-sobe>Todos os planos têm os mesmos recursos. O que muda é o período e o valor por mês.</p>
      </header>
      <div className="cartoes" data-n={ofertas.length}>
        {ofertas.map((o) => {
          const meses = mesesDe(o);
          const eco = economia(o, ofertas);
          return (
            <article key={o.id} className="cartao" data-destaque={o.destaque || undefined} data-sobe>
              <div className="dentro">
                <h3>{o.nome}</h3>
                <p className="selo">{eco ? `${o.destaque ? "Maior economia: " : "Economize "}${reais(eco.centavos)} (${eco.pct}%)` : meses === 1 ? "Cobrança mês a mês" : "Sem desconto"}</p>
                <p className="preco"><strong>{reais(o.precoCentavos)}</strong> <span>{periodo(o)}</span></p>
                <p className="mes">{meses > 1 ? `Equivale a ${reais(Math.round(o.precoCentavos / meses))} por mês` : o.resumo}</p>
                <Link href={linkAssinar(o.id)} className={`ani-botao ${o.destaque ? "" : "vazado"}`}>Assinar plano {o.nome.toLowerCase()}</Link>
                <ul>{o.recursos.map((r) => <li key={r}><Check aria-hidden /> {r}</li>)}</ul>
                <p className="renova">Renovação automática {periodo(o)}. Cancele a próxima cobrança quando quiser.</p>
              </div>
            </article>
          );
        })}
      </div>
      <p className="seguro"><Lock aria-hidden /> O pagamento é processado pela Stripe. A NutriX não guarda os dados do seu cartão.</p>
    </section>
  );
}
