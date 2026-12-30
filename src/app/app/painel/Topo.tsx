"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, Check, Droplet, Dumbbell, Flame, UserRound, Wheat } from "lucide-react";
import { ABREV_DIAS, NOMES_DIAS, fmt } from "./conteudo";

export interface MacrosDia {
  kcal: number;
  proteinaG: number;
  carboidratoG: number;
  gorduraG: number;
}

export interface ProximaRefeicao {
  indice: number;
  nome: string;
  horario?: string;
  alimentos: string[];
  livre: boolean;
  totais: MacrosDia;
}

export interface PropsTopo {
  nome?: string;
  objetivo: string;
  sexo: "masculino" | "feminino";
  dias: number[];
  /** Datas (AAAA-MM-DD) de segunda a domingo da semana atual. */
  semana: string[];
  hoje: number;
  diaSel: number;
  onDia: (dia: number) => void;
  planejado: MacrosDia;
  consumido: MacrosDia;
  proxima: ProximaRefeicao | null;
  podeMarcar: boolean;
  onFeita: (indice: number) => void;
}

/** Primeira tela do painel: avatar ao fundo, dias, anel de calorias, macros e próxima refeição. */
export default function Topo(p: PropsTopo) {
  const restam = p.planejado.kcal - p.consumido.kcal;
  const ehHoje = p.diaSel === p.hoje;
  return (
    <section className="relative isolate overflow-hidden">
      <div className="nx-cena" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/avatar/${p.sexo}.webp`} alt="" className="nx-avatar" fetchPriority="high" />
        <div className="nx-cena-sombra" />
        <div className="nx-feixe" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-24 lg:pb-16 lg:pt-28">
        <div className="lg:max-w-[33rem]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-[family-name:var(--font-inter)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {p.nome ? `Olá, ${p.nome}!` : "Olá!"}
              </h1>
              <p className="mt-1 text-sm text-zinc-300">Seu plano para {p.objetivo.toLowerCase()}</p>
            </div>
            <Link href="/app/progresso" aria-label="Ver meu progresso" className="nx-lente flex h-12 w-12 flex-none items-center justify-center rounded-full text-white">
              <UserRound className="h-5 w-5" aria-hidden />
            </Link>
          </div>

          {/* Dias da semana */}
          <div className="-mx-2 mt-7 grid grid-cols-7">
            {p.dias.map((d) => {
              const ativo = d === p.diaSel;
              return (
                <button
                  key={d}
                  onClick={() => p.onDia(d)}
                  aria-pressed={ativo}
                  aria-label={`${NOMES_DIAS[d - 1]}${d === p.hoje ? ", hoje" : ""}`}
                  className={`flex h-[5.4rem] flex-col items-center gap-1.5 rounded-[1.4rem] pt-3.5 transition ${ativo ? "nx-lente text-white" : "text-zinc-200 [text-shadow:0_1px_6px_rgba(0,0,0,0.9)] hover:text-white"}`}
                >
                  <span className="text-[13px]">{ABREV_DIAS[d - 1]}</span>
                  <span className={`text-lg leading-none ${ativo ? "font-semibold" : ""}`}>{Number(p.semana[d - 1]?.slice(8))}</span>
                  {d === p.hoje && <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-white" />}
                </button>
              );
            })}
          </div>

          {/* Anel de calorias */}
          <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-4">
            <Lado valor={p.planejado.kcal} rotulo="Planejadas" />
            <Anel valor={p.consumido.kcal} meta={p.planejado.kcal} />
            <Lado valor={Math.max(0, restam)} rotulo="Restam" />
          </div>

          {/* Macros */}
          <div className="mt-8 grid grid-cols-3 gap-2.5 sm:gap-4">
            <Macro icone={Wheat} nome="Carboidratos" valor={p.consumido.carboidratoG} meta={p.planejado.carboidratoG} />
            <Macro icone={Droplet} nome="Gorduras" valor={p.consumido.gorduraG} meta={p.planejado.gorduraG} />
            <Macro icone={Dumbbell} nome="Proteínas" valor={p.consumido.proteinaG} meta={p.planejado.proteinaG} />
          </div>

          <a href="#cardapio" className="nx-lente mt-4 flex h-14 items-center justify-center gap-2 rounded-full text-base text-white">
            Ver cardápio {ehHoje ? "de hoje" : `de ${NOMES_DIAS[p.diaSel - 1]!.toLowerCase()}`} <ArrowDown className="h-4 w-4" aria-hidden />
          </a>

          {/* Próxima refeição */}
          <h2 className="mt-8 font-[family-name:var(--font-inter)] text-2xl font-semibold tracking-tight text-white">
            {!p.proxima ? "Dia completo" : ehHoje ? "Próxima refeição" : `Refeição de ${NOMES_DIAS[p.diaSel - 1]!.toLowerCase()}`}
          </h2>
          <div className="nx-cartao mt-4 flex items-center gap-4 rounded-3xl p-4">
            {p.proxima ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/avatar/prato.webp" alt="" width={96} height={96} className="h-20 w-20 flex-none rounded-full object-cover brightness-75 sm:h-24 sm:w-24" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-zinc-300">
                    {[p.proxima.horario && `≈ ${p.proxima.horario}`, p.proxima.livre ? "fora da conta" : `${fmt(p.proxima.totais.kcal)} kcal`].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-0.5 text-lg font-medium leading-tight text-white">{p.proxima.nome}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-snug text-zinc-300">{p.proxima.livre ? "Refeição livre: aproveite sem culpa." : p.proxima.alimentos.join(", ")}</p>
                  {!p.proxima.livre && (
                    <ul className="mt-2 flex gap-4 text-sm text-white">
                      <MiniMacro icone={Wheat} nome="Carboidratos" valor={p.proxima.totais.carboidratoG} />
                      <MiniMacro icone={Droplet} nome="Gorduras" valor={p.proxima.totais.gorduraG} />
                      <MiniMacro icone={Dumbbell} nome="Proteínas" valor={p.proxima.totais.proteinaG} />
                    </ul>
                  )}
                </div>
                {p.podeMarcar && (
                  <button
                    onClick={() => p.onFeita(p.proxima!.indice)}
                    aria-label={`Marcar ${p.proxima.nome} como feita`}
                    className="nx-lente flex h-12 w-12 flex-none items-center justify-center rounded-full text-white hover:bg-nx-verde/30"
                  >
                    <Check className="h-5 w-5" aria-hidden />
                  </button>
                )}
              </>
            ) : (
              <p className="flex items-center gap-3 p-2 text-zinc-200">
                <Check className="h-5 w-5 flex-none text-nx-verde" aria-hidden /> Todas as refeições do dia foram marcadas como feitas.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Lado({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <p className="text-center">
      <span className="block text-lg text-white sm:text-xl">{fmt(valor)}</span>
      <span className="block text-[13px] text-zinc-300">{rotulo}</span>
    </p>
  );
}

function Anel({ valor, meta }: { valor: number; meta: number }) {
  const r = 104;
  const c = 2 * Math.PI * r;
  const f = Math.min(1, Math.max(0, valor / Math.max(meta, 1)));
  return (
    <div className="relative h-[13rem] w-[13rem] sm:h-60 sm:w-60" role="img" aria-label={`${fmt(valor)} de ${fmt(meta)} kcal consumidas`}>
      <svg viewBox="0 0 224 224" className="h-full w-full -rotate-90 overflow-visible">
        <circle cx="112" cy="112" r={r} fill="rgba(3,10,6,0.42)" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" />
        <circle
          cx="112"
          cy="112"
          r={r}
          fill="none"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - f)}
          className="nx-anel-arco"
          style={{ opacity: f > 0 ? 1 : 0 } as CSSProperties}
        />
        <g className="nx-anel-ponta" style={{ transform: `rotate(${f * 360}deg)`, transformOrigin: "112px 112px" }}>
          <circle cx={112 + r} cy="112" r="5.5" fill="#fff" />
          <circle cx={112 + r} cy="112" r="2.4" fill="#06110b" />
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
        <Flame className="h-6 w-6 text-zinc-200" />
        <span className="mt-1 text-4xl font-semibold tracking-tight text-white">{fmt(valor)}</span>
        <span className="mt-0.5 text-sm text-zinc-200">kcal consumidas</span>
      </div>
    </div>
  );
}

function Macro({ icone: I, nome, valor, meta }: { icone: typeof Flame; nome: string; valor: number; meta: number }) {
  return (
    <div className="nx-cartao flex flex-col items-center rounded-3xl px-2.5 py-5 text-center sm:px-5 sm:py-6">
      <I className="h-6 w-6 text-zinc-300" aria-hidden />
      <p className="mt-3 text-[13px] text-white sm:text-base">{nome}</p>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${Math.min(100, (valor / Math.max(meta, 1)) * 100)}%` }} />
      </div>
      <p className="mt-3 whitespace-nowrap text-[13px] text-zinc-100 sm:text-[15px]">
        {fmt(valor)} / {fmt(meta)} g
      </p>
    </div>
  );
}

function MiniMacro({ icone: I, nome, valor }: { icone: typeof Flame; nome: string; valor: number }) {
  return (
    <li className="flex items-center gap-1.5 whitespace-nowrap">
      <I className="h-4 w-4 text-zinc-400" aria-hidden />
      <span className="sr-only">{nome}: </span>
      {fmt(valor)} g
    </li>
  );
}
