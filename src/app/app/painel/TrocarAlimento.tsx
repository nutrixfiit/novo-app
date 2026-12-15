"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, RefreshCw, Search, X } from "lucide-react";
import { infoItem, textoMedida } from "@/lib/gerador/catalogo";
import { aplicarTroca, macrosDe, substitutosPara, totalItens, trocarItem, type DiaSalvo, type PedidoTroca } from "@/lib/gerador/substituir";
import { fmt, normalizarBusca } from "./conteudo";

export interface AlvoTroca {
  dia: number;
  refeicao: number;
  opcao: number;
  item: number;
}

export default function TrocarAlimento({
  alvo,
  dias,
  permitidos,
  nomeDia,
  onFechar,
  onConfirmar,
}: {
  alvo: AlvoTroca;
  dias: DiaSalvo[];
  permitidos: string[];
  nomeDia: string;
  onFechar: () => void;
  onConfirmar: (p: PedidoTroca) => void;
}) {
  const ref = dias.find((d) => d.dia === alvo.dia)!.refeicoes[alvo.refeicao]!;
  const op = ref.opcoes[alvo.opcao]!;
  const atual = op.itens[alvo.item]!;
  const infoAtual = infoItem(atual.alimentoId);
  const mAtual = macrosDe(atual.alimentoId, atual.gramas);
  const antes = totalItens(op.itens);

  const [busca, setBusca] = useState("");
  const [novoId, setNovoId] = useState<string | null>(null);
  const [semana, setSemana] = useState(false);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = overflow;
    };
  }, [onFechar]);

  const opcoes = useMemo(() => {
    const ok = new Set(permitidos);
    return substitutosPara(atual.alimentoId, ref.nome, op.itens.map((i) => i.alimentoId), ok).map((c) => {
      const itens = trocarItem(op.itens, alvo.item, c.alimento.id, ref.nome);
      return { c, itens, gramas: itens[alvo.item]!.gramas, total: totalItens(itens) };
    });
  }, [atual.alimentoId, ref.nome, op.itens, alvo.item, permitidos]);

  const filtradas = opcoes.filter((o) => !busca || normalizarBusca(o.c.nome).includes(normalizarBusca(busca)));
  const escolhida = opcoes.find((o) => o.c.alimento.id === novoId) ?? null;

  const pedido = (s: boolean): PedidoTroca => ({ ...alvo, novoId: novoId ?? "", semana: s });
  const naSemana = useMemo(() => (novoId ? aplicarTroca(dias, pedido(true)).trocas : 0), [novoId, dias]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Trocar ${infoAtual?.nome}`}>
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onFechar} aria-label="Fechar" />
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] border border-white/10 bg-zinc-900 shadow-2xl sm:rounded-[2rem]">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[30rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[80px]" />

        {/* Cabeçalho */}
        <div className="relative flex items-start justify-between gap-4 p-6 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-emerald-300">
              {ref.nome} · {nomeDia} · Opção {alvo.opcao === 0 ? "A" : "B"}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-white">Trocar {infoAtual?.nome.toLowerCase()}</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Agora: {atual.gramas} g · {fmt(mAtual.kcal)} kcal. Escolha o que você tem em casa: a NutriX recalcula as quantidades para manter as calorias da
              refeição.
            </p>
          </div>
          <button onClick={onFechar} className="rounded-full p-2 text-zinc-400 hover:bg-white/5 hover:text-white" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative px-6">
          <label className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 focus-within:border-emerald-400/50">
            <Search className="h-4 w-4 text-zinc-500" aria-hidden />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar alimento"
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </label>
        </div>

        {/* Lista */}
        <ul className="relative mt-3 flex-1 space-y-2 overflow-y-auto px-6 pb-4">
          {filtradas.map(({ c, gramas, total }) => {
            const sel = c.alimento.id === novoId;
            return (
              <li key={c.alimento.id}>
                <button
                  onClick={() => setNovoId(c.alimento.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                    sel ? "border-emerald-400/60 bg-emerald-400/10" : "border-white/10 bg-white/[0.02] hover:border-white/20"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 flex-none items-center justify-center rounded-full border ${sel ? "border-emerald-400 bg-emerald-400 text-zinc-950" : "border-white/20"}`}
                  >
                    {sel && <Check className="h-3.5 w-3.5" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white">{c.nome}</span>
                    <span className="block text-[11px] text-zinc-500">
                      P {fmt(c.alimento.por100g.proteinaG, 1)} · C {fmt(c.alimento.por100g.carboidratoG, 1)} · G {fmt(c.alimento.por100g.gorduraG, 1)} por 100 g
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-semibold text-white">{gramas} g</span>
                    <span className="block text-[11px] text-zinc-500">{textoMedida(gramas, c.medida)}</span>
                  </span>
                  <span className="hidden w-20 text-right text-[11px] text-zinc-400 sm:block">
                    refeição
                    <br />
                    <span className="text-zinc-200">{fmt(total.kcal)} kcal</span>
                  </span>
                </button>
              </li>
            );
          })}
          {!filtradas.length && (
            <li className="rounded-2xl border border-white/10 p-5 text-center text-sm text-zinc-400">
              {opcoes.length ? "Nenhum alimento com esse nome." : "Não há substitutos deste grupo que combinem com as suas restrições."}
            </li>
          )}
        </ul>

        {/* Prévia */}
        {escolhida && (
          <div className="relative border-t border-white/10 bg-black/30 px-6 py-3 sm:py-4">
            <p className="text-[11px] uppercase tracking-widest text-zinc-500">Como fica a refeição{escolhida.itens.some((it, k) => k !== alvo.item && it.gramas !== op.itens[k]!.gramas) ? " (porções ajustadas)" : ""}</p>
            <ul className="mt-2 hidden gap-x-6 gap-y-1 text-sm sm:grid sm:grid-cols-2">
              {escolhida.itens.map((it, k) => {
                const antesG = op.itens[k]!.gramas;
                const mudouAlimento = k === alvo.item;
                return (
                  <li key={k} className="flex items-center justify-between gap-2">
                    <span className={mudouAlimento ? "text-emerald-200" : "text-zinc-300"}>{infoItem(it.alimentoId)?.nome}</span>
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      {!mudouAlimento && antesG !== it.gramas && (
                        <>
                          <span className="text-zinc-500 line-through">{antesG}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden />
                        </>
                      )}
                      <span className="font-medium text-white">{it.gramas} g</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 grid grid-cols-4 gap-2 rounded-2xl bg-white/[0.04] p-3 text-center text-[10px] sm:text-[11px]">
              {(
                [
                  ["kcal", "kcal", ""],
                  ["Proteínas", "proteinaG", " g"],
                  ["Carbos", "carboidratoG", " g"],
                  ["Gorduras", "gorduraG", " g"],
                ] as const
              ).map(([n, k, u]) => (
                <div key={k}>
                  <p className="text-sm font-semibold text-white">
                    {fmt(escolhida.total[k])}
                    {u}
                  </p>
                  <p className="text-zinc-500">
                    {n} <span className="block text-zinc-600 sm:inline">antes {fmt(antes[k])}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ações */}
        <div className="relative flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          {escolhida && naSemana > 1 ? (
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/30 p-1 text-xs sm:w-80">
              <button
                onClick={() => setSemana(false)}
                className={`rounded-xl px-3 py-2 font-medium ${!semana ? "bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/40" : "text-zinc-400"}`}
              >
                Só nesta refeição
              </button>
              <button
                onClick={() => setSemana(true)}
                className={`rounded-xl px-3 py-2 font-medium ${semana ? "bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/40" : "text-zinc-400"}`}
              >
                Na semana toda ({naSemana}×)
              </button>
            </div>
          ) : (
            <span className="text-xs text-zinc-500">Valores da tabela TACO.</span>
          )}
          <button
            disabled={!escolhida}
            onClick={() => onConfirmar(pedido(semana && naSemana > 1))}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw className="h-4 w-4" aria-hidden /> Confirmar troca
          </button>
        </div>
      </div>
    </div>
  );
}
