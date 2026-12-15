"use client";

import { useState } from "react";

export interface ItemVisivel {
  nome: string;
  gramas: number;
  medida: string | null;
}
export interface OpcaoVisivel {
  itens: ItemVisivel[];
  kcal: number;
  proteinaG: number;
  carboidratoG: number;
  gorduraG: number;
}
export interface RefeicaoVisivel {
  nome: string;
  livre: boolean;
  opcoes: OpcaoVisivel[];
}
export interface DiaVisivel {
  dia: number;
  nome: string;
  refeicoes: RefeicaoVisivel[];
}

const ABREV = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export default function Cardapio({ dias, hoje }: { dias: DiaVisivel[]; hoje: number }) {
  const [diaSel, setDiaSel] = useState(hoje);
  const dia = dias.find((d) => d.dia === diaSel) ?? dias[0]!;

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {dias.map((d) => (
          <button
            key={d.dia}
            onClick={() => setDiaSel(d.dia)}
            className={`min-w-14 flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              d.dia === diaSel ? "bg-zinc-900 text-white" : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50"
            }`}
          >
            {ABREV[d.dia - 1]}
            {d.dia === hoje && <span className="ml-1 text-[10px] font-medium text-emerald-500">hoje</span>}
          </button>
        ))}
      </div>

      <h3 className="mt-6 text-xl font-bold text-zinc-900">{dia.nome}</h3>
      <div className="mt-4 space-y-4">
        {dia.refeicoes.map((r) => (
          <Refeicao key={r.nome} r={r} />
        ))}
      </div>
    </div>
  );
}

function Refeicao({ r }: { r: RefeicaoVisivel }) {
  const [op, setOp] = useState(0);
  if (r.livre)
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <p className="font-semibold text-amber-900">{r.nome} · Refeição livre</p>
        <p className="mt-1 text-sm text-amber-800">
          Hoje esta refeição é sua: coma o que tiver vontade, com moderação. As outras refeições do dia seguem o plano.
        </p>
      </div>
    );
  const o = r.opcoes[op]!;
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-100">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-zinc-900">{r.nome}</p>
        <div className="flex rounded-full bg-zinc-100 p-1 text-sm">
          {r.opcoes.map((_, i) => (
            <button
              key={i}
              onClick={() => setOp(i)}
              className={`rounded-full px-4 py-1 font-medium ${i === op ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"}`}
            >
              Opção {i === 0 ? "A" : "B"}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-4 divide-y divide-zinc-100">
        {o.itens.map((it) => (
          <li key={it.nome} className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="text-zinc-800">{it.nome}</span>
            <span className="shrink-0 text-right">
              <span className="font-semibold text-zinc-900">{it.gramas} g</span>
              {it.medida && <span className="block text-xs text-zinc-500">{it.medida}</span>}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 rounded-xl bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600">
        <span className="font-semibold text-zinc-900">{o.kcal} kcal</span>
        <span>Proteínas {o.proteinaG} g</span>
        <span>Carboidratos {o.carboidratoG} g</span>
        <span>Gorduras {o.gorduraG} g</span>
      </div>
    </div>
  );
}
