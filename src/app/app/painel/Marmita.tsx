"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Clock, Moon, Package, Refrigerator, Snowflake, Thermometer } from "lucide-react";
import { marmitaDaSemana } from "@/lib/gerador/preparo";
import type { DiaSalvo } from "@/lib/gerador/substituir";
import { NOMES_DIAS, textoPeso } from "./conteudo";

const horas = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h${m ? String(m).padStart(2, "0") : ""}` : `${m} min`;
};

/** Preparo em lote no domingo para o almoço e o jantar da semana. Usa as opções escolhidas e as trocas. */
export default function Marmita({ dias, escolhas }: { dias: DiaSalvo[]; escolhas: Record<string, number> }) {
  const mm = useMemo(() => marmitaDaSemana(dias, (d, r) => escolhas[`${d}-${r}`] ?? 0), [dias, escolhas]);
  const [feitos, setFeitos] = useState<Set<number>>(new Set());
  const [verPotes, setVerPotes] = useState(false);
  if (!mm.potes.length) return null;

  const alternar = (i: number) =>
    setFeitos((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <section id="marmita" className="scroll-mt-24 border-t border-white/5">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Marmita da semana</p>
            <h2 className="mt-3 font-[family-name:var(--font-inter)] text-3xl font-bold tracking-tight text-white">Cozinhe no domingo, coma a semana toda</h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Somamos o almoço e o jantar dos 7 dias, com as opções que você escolheu e as trocas que fez. Os pesos crus são para cozinhar; os prontos, para montar os
            potes.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4">
          <Numero icone={Package} rotulo="Marmitas" valor={String(mm.potes.length)} nota="almoço e jantar" />
          <Numero icone={Clock} rotulo="Tempo de cozinha" valor={`≈ ${horas(mm.minutos)}`} nota="no domingo, uma vez só" />
          <Numero icone={Refrigerator} rotulo="Geladeira" valor={`${mm.geladeira} potes`} nota="segunda a quarta" />
          <Numero icone={Snowflake} rotulo="Freezer" valor={`${mm.freezer} potes`} nota="quinta a domingo" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* O que cozinhar */}
          <div className="nx-vidro rounded-3xl p-6">
            <p className="text-[11px] uppercase tracking-widest text-zinc-500">O que cozinhar no domingo</p>
            <div className="mt-4 space-y-5">
              {mm.grupos.map((g) => (
                <div key={g.titulo}>
                  <p className="text-sm font-semibold text-white">{g.titulo}</p>
                  <ul className="mt-2 divide-y divide-white/5">
                    {g.itens.map((it) => (
                      <li key={it.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                        <span className="text-zinc-300">{it.nome}</span>
                        <span className="text-right">
                          <span className="block font-semibold text-white">
                            {it.cruComo === "unidade" ? `${Math.max(1, Math.round(it.pronto / 50))} unidades` : `${textoPeso(it.cru)} ${it.cruComo}`}
                          </span>
                          {it.cruComo !== "unidade" && it.cru !== it.pronto && <span className="block text-[11px] text-zinc-500">rende ≈ {textoPeso(Math.round(it.pronto / 10) * 10)}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {mm.naHora.length > 0 && (
              <p className="mt-5 rounded-2xl bg-white/[0.04] p-4 text-xs leading-relaxed text-zinc-400">
                <strong className="font-semibold text-zinc-200">Na hora de comer:</strong> {mm.naHora.join(", ").toLowerCase()}. Salada crua e azeite ficam fora do pote para não
                murchar.
              </p>
            )}
          </div>

          {/* Passo a passo */}
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-6">
            <p className="text-[11px] uppercase tracking-widest text-zinc-500">Passo a passo</p>
            <ol className="mt-4 space-y-4">
              {mm.etapas.map((e, i) => {
                const ok = feitos.has(i);
                return (
                  <li key={i}>
                    <button onClick={() => alternar(i)} className="flex w-full gap-3 rounded-2xl p-2 text-left transition hover:bg-white/[0.04]">
                      <span
                        className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-semibold ${
                          ok ? "bg-nx-verde text-zinc-950" : "bg-nx-verde/15 text-nx-verde"
                        }`}
                      >
                        {ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
                      </span>
                      <span className={ok ? "opacity-50" : ""}>
                        <span className="block text-sm font-semibold text-white">{e.titulo}</span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-zinc-400">{e.texto}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-[11px] uppercase tracking-widest text-zinc-500">Como fazer cada alimento</p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-300">
                {mm.grupos.flatMap((g) => g.itens).map((it) => (
                  <li key={it.id} className="flex gap-2.5">
                    <Check className="mt-1 h-3.5 w-3.5 flex-none text-nx-verde" aria-hidden />
                    {it.passo}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {mm.quarta.length > 0 && (
          <div className="mt-6 flex gap-4 rounded-3xl border border-nx-violeta/25 bg-nx-violeta/[0.06] p-6">
            <Moon className="mt-0.5 h-5 w-5 flex-none text-nx-violeta" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-white">Quarta à noite, 20 minutos</p>
              <p className="mt-1 text-sm text-zinc-400">
                Estes não ficam bons no freezer, então a parte de quinta a domingo é feita no meio da semana:{" "}
                {mm.quarta.map((it, i) => (
                  <span key={it.id}>
                    {i > 0 && (i === mm.quarta.length - 1 ? " e " : ", ")}
                    <strong className="font-medium text-zinc-200">
                      {it.cruComo === "unidade" ? `${Math.max(1, Math.round(it.pronto / 50))} ovos` : `${textoPeso(it.cru)} de ${it.nome.toLowerCase()}`}
                    </strong>
                  </span>
                ))}
                .
              </p>
            </div>
          </div>
        )}

        {/* Potes por dia */}
        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03]">
          <button onClick={() => setVerPotes((v) => !v)} aria-expanded={verPotes} className="flex w-full items-center justify-between gap-4 p-6 text-left">
            <span className="flex items-center gap-3 text-lg font-semibold text-white">
              <Package className="h-5 w-5 text-nx-verde" aria-hidden /> Como montar cada pote
            </span>
            <ChevronDown className={`h-5 w-5 text-zinc-400 transition ${verPotes ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {verPotes && (
            <div className="grid gap-3 border-t border-white/10 p-6 sm:grid-cols-2 lg:grid-cols-3">
              {mm.potes.map((p, i) => (
                <div key={i} className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">
                      {NOMES_DIAS[p.dia - 1]} · <span className="font-normal text-zinc-400">{p.refeicao}</span>
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        p.onde === "geladeira" ? "bg-nx-ciano/15 text-nx-ciano" : "bg-nx-violeta/15 text-nx-violeta"
                      }`}
                    >
                      {p.onde === "geladeira" ? <Refrigerator className="h-3 w-3" aria-hidden /> : <Snowflake className="h-3 w-3" aria-hidden />}
                      {p.onde}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs">
                    {p.itens.map((it) => (
                      <li key={it.id} className="flex justify-between gap-2 text-zinc-400">
                        <span>
                          {it.nome}
                          {it.naQuarta && <span className="ml-1 text-nx-violeta/80">(quarta)</span>}
                        </span>
                        <span className="font-medium text-zinc-200">{it.gramas} g</span>
                      </li>
                    ))}
                  </ul>
                  {p.naHora.length > 0 && <p className="mt-2 text-[11px] text-zinc-500">Na hora: {p.naHora.join(", ").toLowerCase()}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <ul className="mt-6 grid gap-3 text-xs text-zinc-400 sm:grid-cols-3">
          {[
            [Thermometer, "Esfrie rápido: no máximo 2 horas fora da geladeira antes de guardar."],
            [Refrigerator, "Geladeira: até 3 dias. Freezer: até 3 meses, em pote bem fechado."],
            [Snowflake, "Descongele na geladeira, de véspera, e aqueça até sair vapor."],
          ].map(([I, t]) => {
            const Icone = I as typeof Check;
            return (
              <li key={t as string} className="flex gap-2.5 rounded-2xl bg-white/[0.03] p-4">
                <Icone className="mt-0.5 h-4 w-4 flex-none text-nx-ciano" aria-hidden />
                {t as string}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Numero({ icone: I, rotulo, valor, nota }: { icone: typeof Check; rotulo: string; valor: string; nota: string }) {
  return (
    <div className="bg-nx-tinta/70 p-5">
      <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-zinc-500">
        <I className="h-3.5 w-3.5 text-nx-verde" aria-hidden /> {rotulo}
      </p>
      <p className="mt-2 text-xl font-semibold text-white sm:text-2xl">{valor}</p>
      <p className="mt-0.5 text-xs text-zinc-500">{nota}</p>
    </div>
  );
}
