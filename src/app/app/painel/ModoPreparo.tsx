"use client";

import { useMemo, useState } from "react";
import { ChefHat, ChevronDown, Clock, Package } from "lucide-react";
import type { ItemRefeicao } from "@/lib/nutrix/types";
import { modoDePreparo } from "@/lib/gerador/preparo";

/** "Como fazer" de uma opção de refeição. Recalcula sozinho quando a pessoa troca um alimento. */
export default function ModoPreparo({ itens, nomeRefeicao }: { itens: ItemRefeicao[]; nomeRefeicao: string }) {
  const [aberto, setAberto] = useState(false);
  const m = useMemo(() => modoDePreparo(itens, nomeRefeicao), [itens, nomeRefeicao]);
  return (
    <div className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.02]">
      <button
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm"
      >
        <span className="flex items-center gap-2 font-medium text-zinc-200">
          <ChefHat className="h-4 w-4 text-nx-verde" aria-hidden /> Modo de preparo
        </span>
        <span className="flex items-center gap-3 text-xs text-zinc-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {m.minutos} min
          </span>
          {m.minutosComMarmita !== undefined && (
            <span className="hidden items-center gap-1 text-nx-verde/90 sm:flex">
              <Package className="h-3.5 w-3.5" aria-hidden /> {m.minutosComMarmita} min com marmita
            </span>
          )}
          <ChevronDown className={`h-4 w-4 transition ${aberto ? "rotate-180" : ""}`} aria-hidden />
        </span>
      </button>
      {aberto && (
        <div className="border-t border-white/[0.07] px-4 pb-4 pt-3">
          <ol className="space-y-2.5 text-sm leading-relaxed text-zinc-300">
            {m.passos.map((passo, i) => {
              const [titulo, ...resto] = passo.split(": ");
              const temTitulo = resto.length > 0 && titulo!.length < 24;
              return (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-nx-verde/15 text-[11px] font-semibold text-nx-verde">
                    {i + 1}
                  </span>
                  <span>
                    {temTitulo ? (
                      <>
                        <strong className="font-semibold text-white">{titulo}:</strong> {resto.join(": ")}
                      </>
                    ) : (
                      passo
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
          {m.minutosComMarmita !== undefined && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-nx-verde/[0.07] px-3 py-2.5 text-xs text-zinc-300">
              <Package className="mt-0.5 h-3.5 w-3.5 flex-none text-nx-verde" aria-hidden />
              <span>
                Com a <a href="#marmita" className="font-medium text-nx-verde underline-offset-2 hover:underline">marmita da semana</a> pronta, é só aquecer o pote
                por 2 a 3 minutos e montar a salada: cerca de {m.minutosComMarmita} min.
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
