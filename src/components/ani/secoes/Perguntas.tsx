"use client";

import { useState } from "react";
import { m } from "framer-motion";
import { Plus } from "lucide-react";
import { Movel } from "../Movel";
import type { Pergunta } from "../perguntas";

export default function Perguntas({ itens }: { itens: Pergunta[] }) {
  const [aberta, setAberta] = useState<number | null>(0);
  return (
    <section id="perguntas" className="ani-faq" data-cena="plano">
      <h2 data-titulo>Perguntas frequentes</h2>
      <Movel>
        <div className="lista">
          {itens.map((x, i) => {
            const on = aberta === i;
            return (
              <div key={x.p} data-aberta={on || undefined}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`r-${i}`} id={`p-${i}`} onClick={() => setAberta(on ? null : i)}>
                    {x.p}
                    <m.span animate={{ rotate: on ? 45 : 0 }} aria-hidden><Plus /></m.span>
                  </button>
                </h3>
                <m.div id={`r-${i}`} role="region" aria-labelledby={`p-${i}`} initial={false} animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0, visibility: on ? "visible" : "hidden" }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>
                  <p>{x.r}</p>
                </m.div>
              </div>
            );
          })}
        </div>
      </Movel>
    </section>
  );
}
