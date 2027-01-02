"use client";

import { useState } from "react";
import Foto from "../Foto";

const PERFIS = [
  { t: "Quero emagrecer", d: "Um déficit moderado, com piso de segurança e comida de verdade.", f: "emagrecer" },
  { t: "Quero ganhar massa", d: "Proteína por quilo do seu peso, distribuída ao longo do dia.", f: "massa" },
  { t: "Quero organizar a alimentação", d: "Sete dias definidos, lista de compras e horários da sua rotina.", f: "organizar" },
  { t: "Quero melhorar meus hábitos", d: "Mais variedade e qualidade, sem foco na balança.", f: "habitos" },
  { t: "Preciso de praticidade", d: "Marmita da semana, modo de preparo e trocas rápidas.", f: "praticidade" },
  { t: "Quero uma estratégia minha", d: "Montada com as suas preferências, restrições e objetivo.", f: "estrategia" },
];

export default function ParaQuem() {
  const [sel, setSel] = useState(0);
  return (
    <section id="para-quem" className="ani-quem" data-cena="plano">
      <header className="ani-cabeca">
        <h2 data-titulo>Para quem é a NutriX?</h2>
      </header>
      <ul data-sobe>
        {PERFIS.map((p, i) => (
          <li key={p.t} data-ativo={i === sel || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setSel(i)}>
            <button type="button" onClick={() => setSel(i)} aria-pressed={i === sel}>
              <Foto src={`/landing/${p.f}`} alt="" sizes="(min-width: 900px) 45vw, 78vw" />
              <span className="legenda"><strong>{p.t}</strong><span>{p.d}</span></span>
            </button>
          </li>
        ))}
      </ul>
      <p className="nota">A estratégia adequada depende das suas características e necessidades individuais. A NutriX é indicada para adultos.</p>
    </section>
  );
}
