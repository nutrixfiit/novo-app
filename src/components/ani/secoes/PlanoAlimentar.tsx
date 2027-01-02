"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronDown, Clock } from "lucide-react";
import type { RefeicaoDemo } from "../demo";
import Foto from "../Foto";
import { Movel } from "../Movel";

export default function PlanoAlimentar({ refeicoes }: { refeicoes: RefeicaoDemo[] }) {
  const [r, setR] = useState(1);
  const [o, setO] = useState(0);
  const [preparo, setPreparo] = useState(false);
  const ref = refeicoes[r]!;
  const op = ref.opcoes[o]!;
  const escolher = (i: number) => {
    setR(i);
    setO(0);
  };

  return (
    <section id="plano" className="ani-plano" data-cena="plano">
      <header className="ani-cabeca">
        <h2 data-titulo>Um plano que considera a sua realidade.</h2>
        <p className="ani-lead" data-sobe>O planejamento parte das suas preferências, dos alimentos que você tem por perto e dos objetivos que informou. O que você rejeita não aparece em nenhuma refeição, opção ou troca.</p>
      </header>
      <Movel>
        <div className="mesa" data-sobe>
          <div className="foto">
            <AnimatePresence initial={false}>
              <m.div key={ref.id} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}>
                <Foto src={ref.foto} alt={ref.alt} sizes="(min-width: 900px) 50vw, 100vw" />
              </m.div>
            </AnimatePresence>
            <p>Foto ilustrativa</p>
          </div>

          <div className="ficha">
            <div className="abas" role="tablist" aria-label="Refeições do dia">
              {refeicoes.map((x, i) => (
                <button
                  key={x.id}
                  role="tab"
                  type="button"
                  id={`aba-${x.id}`}
                  aria-selected={i === r}
                  aria-controls="ficha-refeicao"
                  tabIndex={i === r ? 0 : -1}
                  onClick={() => escolher(i)}
                  onKeyDown={(e) => {
                    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                    if (!d) return;
                    const n = (i + d + refeicoes.length) % refeicoes.length;
                    escolher(n);
                    document.getElementById(`aba-${refeicoes[n]!.id}`)?.focus();
                  }}
                >
                  {i === r && <m.span layoutId="aba-plano" className="fundo" />}
                  <span>{x.nome}</span>
                </button>
              ))}
            </div>

            <div id="ficha-refeicao" role="tabpanel" aria-labelledby={`aba-${ref.id}`}>
              <div className="titulo">
                <h3>{ref.nome} <small>{ref.hora}</small></h3>
                <div className="opcoes" role="group" aria-label="Opções equivalentes">
                  {["Opção A", "Opção B"].map((t, i) => (
                    <button key={t} type="button" aria-pressed={o === i} onClick={() => setO(i)}>{t}</button>
                  ))}
                </div>
              </div>
              <m.ul key={`${r}-${o}`} className="itens" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                {op.itens.map((it) => (
                  <li key={it.nome}>
                    <span>{it.nome}<small>{it.medida}</small></span>
                    <strong>{it.gramas} g</strong>
                  </li>
                ))}
              </m.ul>
              <dl className="nutri">
                <div><dt>Energia</dt><dd>{op.total.kcal}<small> kcal</small></dd></div>
                <div><dt>Proteínas</dt><dd>{op.total.proteinaG}<small> g</small></dd></div>
                <div><dt>Carboidratos</dt><dd>{op.total.carboidratoG}<small> g</small></dd></div>
                <div><dt>Gorduras</dt><dd>{op.total.gorduraG}<small> g</small></dd></div>
              </dl>
              <button type="button" className="preparo" aria-expanded={preparo} aria-controls="modo-preparo" onClick={() => setPreparo((v) => !v)}>
                <Clock aria-hidden /> Modo de preparo, {op.minutos} min <ChevronDown aria-hidden data-aberto={preparo || undefined} />
              </button>
              <AnimatePresence initial={false}>
                {preparo && (
                  <m.div id="modo-preparo" className="passos" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>
                    <ol>{op.passos.map((p) => <li key={p}>{p}</li>)}</ol>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Movel>
      <p className="ilustrativo">Exemplo de planejamento, calculado pelo motor da NutriX com valores da tabela TACO para uma pessoa fictícia. O seu depende das suas respostas.</p>
    </section>
  );
}
