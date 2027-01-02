"use client";

import { useState } from "react";
import { m } from "framer-motion";
import { EVOLUCAO } from "../evolucao";
import { Movel } from "../Movel";

const fmt = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const W = 640, H = 240, ESQ = 8, DIR = 56, TOPO = 26, BASE = 30;

export default function Evolucao() {
  const { pesos, meta, medidas, adesao, historico } = EVOLUCAO;
  const [sel, setSel] = useState<number | null>(null);
  const min = 71, max = 74.5;
  const x = (i: number) => ESQ + (i * (W - ESQ - DIR)) / (pesos.length - 1);
  const y = (v: number) => TOPO + ((max - v) / (max - min)) * (H - TOPO - BASE);
  const linha = pesos.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ult = pesos.length - 1;
  const foco = sel ?? ult;
  const feito = (pesos[0]! - pesos[ult]!) / (pesos[0]! - meta);
  const semanasBoas = adesao.filter((a) => a >= 0.8).length;

  return (
    <section id="evolucao" className="ani-evolucao" data-cena="plano">
      <header className="ani-cabeca">
        <h2 data-titulo>Pequenas evoluções. Grandes transformações.</h2>
        <p className="ani-lead" data-sobe>O check-in semanal guarda seu histórico e mostra a tendência. É ela, e não uma pesagem isolada, que decide se o plano muda.</p>
      </header>
      <Movel>
        <div className="quadro">
          <figure className="peso ani-painel" data-sobe>
            <figcaption>
              <span>Histórico de peso</span>
              <strong>{fmt(pesos[foco]!)} kg</strong>
              <small>semana {foco + 1}</small>
            </figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Exemplo de gráfico de peso em 10 semanas, de ${fmt(pesos[0]!)} kg a ${fmt(pesos[ult]!)} kg`} onPointerLeave={() => setSel(null)}>
              <defs>
                <linearGradient id="area-peso" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#65e52e" stopOpacity=".28" />
                  <stop offset="1" stopColor="#65e52e" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[72, 73, 74].map((v) => (
                <g key={v}>
                  <line x1={ESQ} x2={W - DIR + 8} y1={y(v)} y2={y(v)} className="grade" />
                  <text x={W - DIR + 16} y={y(v) + 4}>{v} kg</text>
                </g>
              ))}
              <m.path d={`${linha} L${x(ult)},${H - BASE} L${x(0)},${H - BASE} Z`} fill="url(#area-peso)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.9 }} />
              <m.path d={linha} className="linha" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: "easeInOut" }} />
              <line x1={x(foco)} x2={x(foco)} y1={TOPO - 10} y2={H - BASE} className="cursor" />
              <circle cx={x(foco)} cy={y(pesos[foco]!)} r="6" className="ponto" />
              {pesos.map((_, i) => (
                <rect key={i} x={x(i) - (W - ESQ - DIR) / 18} y={0} width={(W - ESQ - DIR) / 9} height={H} fill="transparent" onPointerEnter={() => setSel(i)} onPointerDown={() => setSel(i)} />
              ))}
              <text x={x(0)} y={H - 6}>semana 1</text>
              <text x={x(ult)} y={H - 6} textAnchor="end">semana 10</text>
            </svg>
          </figure>

          <div className="meta ani-painel" data-sobe>
            <h3>Meta</h3>
            <strong>{fmt(pesos[ult]! - meta)} kg</strong>
            <small>para chegar aos {meta} kg definidos</small>
            <m.div className="barra" initial="antes" whileInView="depois" viewport={{ once: true }}>
              <m.i variants={{ antes: { scaleX: 0 }, depois: { scaleX: feito } }} transition={{ duration: 1.2, delay: 0.2 }} />
            </m.div>
          </div>

          <div className="consistencia ani-painel" data-sobe>
            <h3>Consistência</h3>
            <strong>{semanasBoas} de {adesao.length}</strong>
            <small>semanas seguindo quase tudo ou tudo</small>
            <div className="semanas" aria-hidden>
              {adesao.map((a, i) => <m.i key={i} style={{ "--a": a } as React.CSSProperties} initial={{ scaleY: 0 }} whileInView={{ scaleY: a }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} />)}
            </div>
          </div>

          <div className="medidas ani-painel" data-sobe>
            <h3>Medidas corporais</h3>
            <table>
              <thead className="sr-only"><tr><th>Medida</th><th>Agora</th><th>Variação</th></tr></thead>
              <tbody>
                {medidas.map((d) => {
                  const v = d.agora - d.antes;
                  return <tr key={d.nome}><th scope="row">{d.nome}</th><td>{fmt(d.agora)} cm</td><td>{v === 0 ? "igual" : `${v > 0 ? "+" : "−"}${fmt(Math.abs(v))}`}</td></tr>;
                })}
              </tbody>
            </table>
          </div>

          <div className="historico ani-painel" data-sobe>
            <h3>Histórico de atualizações</h3>
            <ol>{historico.map((h) => <li key={h.quando}><span>{h.quando}</span>{h.texto}</li>)}</ol>
          </div>
        </div>
      </Movel>
      <p className="ilustrativo">Demonstração com dados fictícios. Não representa o resultado de um cliente, e cada pessoa evolui no próprio ritmo.</p>
    </section>
  );
}
