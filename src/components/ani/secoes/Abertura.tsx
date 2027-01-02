import Link from "next/link";
import { ArrowDown, ArrowRight, Cpu, Stethoscope, UserRound } from "lucide-react";
import type { Demo } from "../demo";

const num = (n: number) => n.toLocaleString("pt-BR");

export default function Abertura({ cta, metas }: { cta: string; metas: Demo["metas"] }) {
  // Cada leitura corresponde a um anel do objeto: o arco aceso tem o tamanho da fração de calorias.
  const leituras = [
    { c: "l1", nome: "Proteínas", valor: `${metas.proteinaG} g`, pct: metas.pct.p },
    { c: "l2", nome: "Carboidratos", valor: `${metas.carboidratoG} g`, pct: metas.pct.c },
    { c: "l3", nome: "Gorduras", valor: `${metas.gorduraG} g`, pct: metas.pct.g },
  ];
  return (
    <section className="ani-abertura" data-cena="abertura">
      <div className="conteudo">
        <p className="assinatura">Adaptive Nutrition Intelligence</p>
        <h1>
          <span className="linha"><span>Seu corpo.</span></span>
          <span className="linha"><span>Sua rotina.</span></span>
          <span className="linha"><span>Sua <em>nutrição.</em></span></span>
        </h1>
        <p className="ani-lead">
          Uma alimentação personalizada, desenvolvida com inteligência artificial e acompanhamento profissional para acompanhar seus objetivos e sua evolução.
        </p>
        <div className="botoes">
          <Link href={cta} className="ani-botao">Quero minha dieta personalizada <ArrowRight aria-hidden /></Link>
          <a href="#como-funciona" className="ani-botao vazado">Conhecer a NutriX</a>
        </div>
      </div>

      <div className="leituras" aria-hidden>
        {leituras.map((l) => (
          <div key={l.c} className={l.c}>
            <span>{l.nome}</span>
            <strong>{l.valor}</strong>
            <i><b style={{ width: `${l.pct}%` }} /></i>
          </div>
        ))}
        <div className="l4">
          <span>Meta do dia</span>
          <strong>{num(metas.kcal)} kcal</strong>
        </div>
      </div>

      <div className="rodape">
        <ul>
          <li><UserRound aria-hidden /> Nutrição personalizada</li>
          <li><Cpu aria-hidden /> Inteligência artificial</li>
          <li><Stethoscope aria-hidden /> Acompanhamento profissional</li>
        </ul>
        <p>Valores de um exemplo ilustrativo</p>
        <a href="#unico" aria-label="Continuar"><ArrowDown aria-hidden /></a>
      </div>
    </section>
  );
}
