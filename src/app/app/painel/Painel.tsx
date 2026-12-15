"use client";

import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import {
  Apple,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Droplets,
  Flame,
  GlassWater,
  Info,
  Leaf,
  Lightbulb,
  Moon,
  Pill,
  RefreshCw,
  Scale,
  ShoppingBasket,
  Sparkles,
  Sun,
  Target,
  Undo2,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { textoMedida, infoItem } from "@/lib/gerador/catalogo";
import { aplicarDesfazer, aplicarTroca, totalItens, type DiaSalvo, type PedidoTroca } from "@/lib/gerador/substituir";
import type { ResultadoTroca } from "../actions";
import { ABREV_DIAS, DICAS_GERAIS, DICAS_OBJETIVO, NOMES_DIAS, fmt, kcalItem, listaDeCompras, textoPeso } from "./conteudo";
import TrocarAlimento, { type AlvoTroca } from "./TrocarAlimento";

export interface MetaPainel {
  kcal: number;
  proteinaG: number;
  carboidratoG: number;
  gorduraG: number;
  fibraG: number;
  aguaMl: number;
  tmb: number;
  get: number;
  ajustePct: number;
  formula: string;
  avisos: string[];
}

export interface PropsPainel {
  nome?: string;
  objetivo: { valor: string; nome: string };
  meta: MetaPainel;
  dados: { pesoKg: number; alturaCm: number; idade: number; atividade: string; pesoDesejadoKg?: number | null };
  dias: DiaSalvo[];
  hoje: number;
  horarios: string[];
  permitidos: string[];
  suplementos: { wheyNoPlano: boolean; usaWhey: boolean; saborWhey?: string; creatina: boolean; outros?: string };
  aguaAtualLitros?: number | null;
  montadoEm: string;
  diaLivre?: number | null;
  avisos?: ReactNode;
  rodape?: ReactNode;
  salvarTroca: (p: PedidoTroca) => Promise<ResultadoTroca>;
  salvarDesfazer: (dia: number, refeicao: number, opcao: number) => Promise<ResultadoTroca>;
}

const COR = {
  proteina: { barra: "bg-emerald-400", texto: "text-emerald-300", traco: "#34d399" },
  carbo: { barra: "bg-lime-300", texto: "text-lime-200", traco: "#bef264" },
  gordura: { barra: "bg-amber-300", texto: "text-amber-200", traco: "#fcd34d" },
};

function iconeRefeicao(nome: string) {
  if (/caf/i.test(nome)) return Coffee;
  if (/almo/i.test(nome)) return Sun;
  if (/jant/i.test(nome)) return UtensilsCrossed;
  if (/ceia/i.test(nome)) return Moon;
  return Apple;
}

export default function Painel(p: PropsPainel) {
  const [dias, setDias] = useState(p.dias);
  const [diaSel, setDiaSel] = useState(p.dias.some((d) => d.dia === p.hoje) ? p.hoje : p.dias[0]!.dia);
  const [escolhas, setEscolhas] = useState<Record<string, number>>({});
  const [troca, setTroca] = useState<AlvoTroca | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, iniciar] = useTransition();

  const escolha = (dia: number, r: number) => escolhas[`${dia}-${r}`] ?? 0;
  const dia = dias.find((d) => d.dia === diaSel) ?? dias[0]!;

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  // Totais do dia com as opções escolhidas
  const totalDia = useMemo(() => {
    const t = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0, fibraG: 0 };
    const porRefeicao: { nome: string; kcal: number; livre: boolean }[] = [];
    dia.refeicoes.forEach((r, ri) => {
      if (r.livre) return porRefeicao.push({ nome: r.nome, kcal: 0, livre: true });
      const m = totalItens(r.opcoes[escolha(dia.dia, ri)]?.itens ?? []);
      for (const k of ["kcal", "proteinaG", "carboidratoG", "gorduraG", "fibraG"] as const) t[k] += m[k];
      porRefeicao.push({ nome: r.nome, kcal: m.kcal, livre: false });
    });
    return { ...t, porRefeicao };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dia, escolhas]);

  const compras = useMemo(() => listaDeCompras(dias, escolha), [dias, escolhas]); // eslint-disable-line react-hooks/exhaustive-deps

  function confirmarTroca(pedido: PedidoTroca) {
    const anterior = dias;
    const local = aplicarTroca(dias, pedido);
    setDias(local.dias);
    setTroca(null);
    iniciar(async () => {
      const r = await p.salvarTroca(pedido).catch(() => ({ ok: false as const, erro: "Sem conexão." }));
      if (r.ok) {
        setDias(r.dias);
        setAviso({ tipo: "ok", texto: r.trocas > 1 ? `Troca feita em ${r.trocas} refeições da semana. Quantidades recalculadas.` : "Troca feita. As quantidades foram recalculadas." });
      } else {
        setDias(anterior);
        setAviso({ tipo: "erro", texto: r.erro });
      }
    });
  }

  function desfazer(diaN: number, r: number, o: number) {
    const anterior = dias;
    setDias(aplicarDesfazer(dias, diaN, r, o));
    iniciar(async () => {
      const res = await p.salvarDesfazer(diaN, r, o).catch(() => ({ ok: false as const, erro: "Sem conexão." }));
      if (res.ok) {
        setDias(res.dias);
        setAviso({ tipo: "ok", texto: "Refeição voltou para os alimentos originais." });
      } else {
        setDias(anterior);
        setAviso({ tipo: "erro", texto: res.erro });
      }
    });
  }

  const m = p.meta;
  const kcalP = m.proteinaG * 4;
  const kcalC = m.carboidratoG * 4;
  const kcalG = m.gorduraG * 9;
  const kcalMacros = kcalP + kcalC + kcalG || 1;
  const copos = Math.ceil(m.aguaMl / 250);
  const ajusteKcal = Math.round(m.kcal - m.get);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-48 left-1/2 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-lime-300/10 blur-[100px]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        </div>
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pb-12 pt-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pb-16 lg:pt-36">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Seu plano está pronto
            </span>
            <h1 className="mt-6 font-[family-name:var(--font-inter)] text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
              {p.nome ? `Olá, ${p.nome}.` : "Olá!"}{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-lime-200 to-emerald-400 bg-clip-text text-transparent">
                Sua semana já está no prato.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              Cardápio de segunda a domingo para <strong className="font-semibold text-white">{p.objetivo.nome.toLowerCase()}</strong>, com 2
              opções equivalentes em cada refeição. Faltou algum alimento em casa? Troque por outro e a NutriX recalcula as quantidades na hora.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 text-xs text-zinc-300">
              {[
                [CalendarDays, `Montado em ${p.montadoEm}`],
                [BadgeCheck, "Conferido pela tabela TACO"],
                [Check, "Revisão pela equipe de nutricionistas"],
              ].map(([Icone, t]) => {
                const I = Icone as typeof Check;
                return (
                  <li key={t as string} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                    <I className="h-3.5 w-3.5 text-emerald-300" aria-hidden /> {t as string}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Meta diária */}
          <div className="relative">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500/25 via-lime-300/10 to-transparent blur-2xl" />
            <div className="relative rounded-[2rem] border border-white/10 bg-zinc-900/80 p-6 shadow-2xl shadow-black/50 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-widest text-zinc-500">Sua meta diária</p>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-medium text-emerald-300">Calculada para você</span>
              </div>
              <div className="mt-5 flex items-center gap-4 sm:gap-6">
                <Rosca
                  partes={[
                    { v: kcalP / kcalMacros, cor: COR.proteina.traco },
                    { v: kcalC / kcalMacros, cor: COR.carbo.traco },
                    { v: kcalG / kcalMacros, cor: COR.gordura.traco },
                  ]}
                >
                  <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{fmt(m.kcal)}</span>
                  <span className="text-xs text-zinc-400">kcal por dia</span>
                </Rosca>
                <ul className="flex-1 space-y-3 text-sm">
                  {[
                    ["Proteínas", m.proteinaG, kcalP, COR.proteina],
                    ["Carboidratos", m.carboidratoG, kcalC, COR.carbo],
                    ["Gorduras", m.gorduraG, kcalG, COR.gordura],
                  ].map(([nome, g, kc, cor]) => (
                    <li key={nome as string}>
                      <div className="flex items-baseline justify-between">
                        <span className="flex items-center gap-2 text-zinc-300">
                          <span className={`h-2 w-2 rounded-full ${(cor as typeof COR.proteina).barra}`} />
                          {nome as string}
                        </span>
                        <span className="whitespace-nowrap font-semibold text-white">{fmt(g as number)} g</span>
                      </div>
                      <p className="pl-4 text-[11px] text-zinc-500">{Math.round(((kc as number) / kcalMacros) * 100)}% das calorias</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-zinc-500">
                    <Droplets className="h-3.5 w-3.5 text-sky-300" aria-hidden /> Água
                  </p>
                  <p className="mt-1 text-xl font-semibold text-white">{fmt(m.aguaMl / 1000, 1)} L</p>
                  <p className="text-[11px] text-zinc-500">≈ {copos} copos de 250 ml</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-zinc-500">
                    <Leaf className="h-3.5 w-3.5 text-lime-300" aria-hidden /> Fibras
                  </p>
                  <p className="mt-1 text-xl font-semibold text-white">{fmt(m.fibraG)} g</p>
                  <p className="text-[11px] text-zinc-500">para saciedade e intestino</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Números do cálculo */}
        <div className="relative mx-auto max-w-6xl px-5 pb-14">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4">
            <Numero icone={Flame} rotulo="Gasto em repouso" valor={`${fmt(m.tmb)} kcal`} nota={m.formula === "katch_mcardle" ? "Katch-McArdle" : "Mifflin-St Jeor"} />
            <Numero icone={Target} rotulo="Gasto total do dia" valor={`${fmt(m.get)} kcal`} nota={`com atividade ${p.dados.atividade.toLowerCase()}`} />
            <Numero
              icone={Scale}
              rotulo={ajusteKcal < 0 ? "Déficit para seu objetivo" : ajusteKcal > 0 ? "Superávit para seu objetivo" : "Ajuste para seu objetivo"}
              valor={ajusteKcal === 0 ? "Manutenção" : `${ajusteKcal > 0 ? "+" : "−"}${fmt(Math.abs(ajusteKcal))} kcal`}
              nota={ajusteKcal === 0 ? "comer o que você gasta" : `${fmt(Math.abs(m.ajustePct * 100))}% do gasto total`}
            />
            <Numero
              icone={Sparkles}
              rotulo="Seu ponto de partida"
              valor={`${fmt(p.dados.pesoKg, 1)} kg`}
              nota={p.dados.pesoDesejadoKg ? `meta: ${fmt(p.dados.pesoDesejadoKg, 1)} kg` : `${fmt(p.dados.alturaCm)} cm · ${p.dados.idade} anos`}
            />
          </div>
          {p.avisos && <div className="mt-6 space-y-3">{p.avisos}</div>}
        </div>
      </section>

      {/* Cardápio */}
      <section id="cardapio" className="scroll-mt-24 border-t border-white/5 bg-zinc-950">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Cardápio da semana</p>
              <h2 className="mt-3 font-[family-name:var(--font-inter)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {NOMES_DIAS[dia.dia - 1]}
                {dia.dia === p.hoje && <span className="ml-3 align-middle text-sm font-medium text-emerald-300">hoje</span>}
              </h2>
            </div>
            <p className="max-w-sm text-sm text-zinc-400">Escolha a opção A ou B de cada refeição: as duas têm as mesmas calorias. O resumo ao lado acompanha a sua escolha.</p>
          </div>

          {/* Dias */}
          <div className="-mx-5 mt-6 overflow-x-auto px-5 pb-2 pt-3">
            <div className="flex min-w-max gap-2 sm:grid sm:min-w-0 sm:grid-cols-7">
              {dias.map((d) => {
                const kc = d.refeicoes.reduce((s, r, ri) => s + (r.livre ? 0 : totalItens(r.opcoes[escolha(d.dia, ri)]?.itens ?? []).kcal), 0);
                const ativo = d.dia === diaSel;
                const livre = d.refeicoes.some((r) => r.livre);
                return (
                  <button
                    key={d.dia}
                    onClick={() => setDiaSel(d.dia)}
                    className={`relative w-[4.6rem] rounded-2xl border px-2 py-3 text-center transition sm:w-auto ${
                      ativo ? "border-emerald-400/60 bg-emerald-400/10 text-white" : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <span className="block text-sm font-semibold">{ABREV_DIAS[d.dia - 1]}</span>
                    <span className={`mt-0.5 block text-[11px] ${ativo ? "text-emerald-200" : "text-zinc-500"}`}>{fmt(kc)} kcal</span>
                    {d.dia === p.hoje && <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-emerald-400 px-2 text-[10px] font-semibold text-zinc-950">hoje</span>}
                    {livre && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-300" title="Tem refeição livre" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            {/* Refeições */}
            <ol className="relative space-y-5 order-2 lg:order-1">
              {dia.refeicoes.map((r, ri) => (
                <li key={`${dia.dia}-${ri}`}>
                  {r.livre ? (
                    <RefeicaoLivre nome={r.nome} horario={p.horarios[ri]} />
                  ) : (
                    <CartaoRefeicao
                      nome={r.nome}
                      horario={p.horarios[ri]}
                      opcoes={r.opcoes}
                      sel={escolha(dia.dia, ri)}
                      metaKcal={m.kcal}
                      onSel={(o) => setEscolhas((e) => ({ ...e, [`${dia.dia}-${ri}`]: o }))}
                      onTrocar={(o, item) => setTroca({ dia: dia.dia, refeicao: ri, opcao: o, item })}
                      onDesfazer={(o) => desfazer(dia.dia, ri, o)}
                      ocupado={salvando}
                    />
                  )}
                </li>
              ))}
            </ol>

            {/* Resumo do dia */}
            <aside className="order-1 space-y-5 lg:order-2 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6">
                <p className="text-[11px] uppercase tracking-widest text-zinc-500">Total de {NOMES_DIAS[dia.dia - 1].toLowerCase()}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <p className="text-4xl font-bold tracking-tight text-white">
                    {fmt(totalDia.kcal)} <span className="text-base font-normal text-zinc-400">kcal</span>
                  </p>
                  <p className="text-sm text-zinc-400">de {fmt(m.kcal)}</p>
                </div>
                <Barra valor={totalDia.kcal} meta={m.kcal} cor="bg-gradient-to-r from-emerald-400 to-lime-300" grossa />
                <div className="mt-5 space-y-3">
                  <BarraMacro nome="Proteínas" valor={totalDia.proteinaG} meta={m.proteinaG} cor={COR.proteina.barra} />
                  <BarraMacro nome="Carboidratos" valor={totalDia.carboidratoG} meta={m.carboidratoG} cor={COR.carbo.barra} />
                  <BarraMacro nome="Gorduras" valor={totalDia.gorduraG} meta={m.gorduraG} cor={COR.gordura.barra} />
                  <BarraMacro nome="Fibras" valor={totalDia.fibraG} meta={m.fibraG} cor="bg-teal-300" />
                </div>
                {totalDia.porRefeicao.some((x) => x.livre) && (
                  <p className="mt-4 text-xs text-amber-200/80">Hoje tem refeição livre: ela fica fora da conta.</p>
                )}

                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="text-[11px] uppercase tracking-widest text-zinc-500">Calorias por refeição</p>
                  <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white/5">
                    {totalDia.porRefeicao.map((x, i) =>
                      x.livre ? null : (
                        <div
                          key={i}
                          className={["bg-emerald-400", "bg-lime-300", "bg-amber-300", "bg-teal-300", "bg-emerald-200", "bg-lime-500"][i % 6]}
                          style={{ width: `${(x.kcal / Math.max(totalDia.kcal, 1)) * 100}%` }}
                        />
                      ),
                    )}
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {totalDia.porRefeicao.map((x, i) => (
                      <li key={i} className="flex items-center justify-between text-zinc-400">
                        <span className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${x.livre ? "bg-amber-300/40" : ["bg-emerald-400", "bg-lime-300", "bg-amber-300", "bg-teal-300", "bg-emerald-200", "bg-lime-500"][i % 6]}`} />
                          {x.nome}
                        </span>
                        <span className="text-zinc-300">{x.livre ? "livre" : `${fmt(x.kcal)} kcal`}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="hidden lg:block">
                <Agua aguaMl={m.aguaMl} atualLitros={p.aguaAtualLitros} />
              </div>
            </aside>
            <div className="order-3 lg:hidden">
              <Agua aguaMl={m.aguaMl} atualLitros={p.aguaAtualLitros} />
            </div>
          </div>
        </div>
      </section>

      {/* Suplementos, dicas */}
      <section className="border-t border-white/5 bg-zinc-950">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 py-14 lg:grid-cols-3">
          <Bloco icone={Pill} titulo="Suplementos">
            <ul className="space-y-3 text-sm text-zinc-300">
              {p.suplementos.wheyNoPlano && (
                <li>
                  <strong className="font-semibold text-white">Whey protein</strong>
                  {p.suplementos.saborWhey ? ` (${p.suplementos.saborWhey})` : ""}: já está no seu cardápio, com a quantidade calculada em gramas. Bata com água ou
                  com o leite indicado.
                </li>
              )}
              {p.suplementos.usaWhey && !p.suplementos.wheyNoPlano && (
                <li>
                  <strong className="font-semibold text-white">Whey protein</strong>: não entrou no plano, conforme suas respostas. Sua proteína vem da comida.
                </li>
              )}
              {p.suplementos.creatina && (
                <li>
                  <strong className="font-semibold text-white">Creatina</strong>: 3 a 5 g por dia, todos os dias, em qualquer horário. Ela não tem calorias e não muda
                  o cardápio.
                </li>
              )}
              {p.suplementos.outros && (
                <li>
                  <strong className="font-semibold text-white">Outros que você usa</strong>: {p.suplementos.outros}. Mantenha como orientado pelo seu médico ou
                  nutricionista.
                </li>
              )}
              {!p.suplementos.usaWhey && !p.suplementos.creatina && !p.suplementos.outros && (
                <li>Você não usa suplementos e o plano não depende de nenhum: tudo vem da comida do dia a dia.</li>
              )}
            </ul>
          </Bloco>

          <Bloco icone={Lightbulb} titulo={`Dicas para ${p.objetivo.nome.toLowerCase()}`}>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {(DICAS_OBJETIVO[p.objetivo.valor] ?? DICAS_OBJETIVO.reeducacao_alimentar!).map((d) => (
                <li key={d} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 flex-none text-emerald-300" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          </Bloco>

          <Bloco icone={Info} titulo="Como usar o plano">
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {DICAS_GERAIS.map((d) => (
                <li key={d} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 flex-none text-emerald-300" aria-hidden />
                  {d}
                </li>
              ))}
              {p.diaLivre && (
                <li className="flex gap-2.5">
                  <Wine className="mt-0.5 h-4 w-4 flex-none text-amber-300" aria-hidden />
                  Sua refeição livre é na {NOMES_DIAS[p.diaLivre - 1]!.toLowerCase()}. Aproveite sem culpa e volte ao plano na refeição seguinte.
                </li>
              )}
            </ul>
          </Bloco>
        </div>
      </section>

      {/* Lista de compras */}
      <section id="compras" className="scroll-mt-24 border-t border-white/5 bg-zinc-950">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Lista de compras</p>
              <h2 className="mt-3 font-[family-name:var(--font-inter)] text-3xl font-bold tracking-tight text-white">Tudo o que você vai comer na semana</h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Soma das opções escolhidas nos 7 dias. Os pesos são do alimento pronto: arroz e feijão crus rendem cerca de 2,5 vezes, e carnes perdem cerca de 30% no
              preparo.
            </p>
          </div>
          <ListaCompras grupos={compras} />
        </div>
      </section>

      {/* Como foi calculado */}
      <section className="border-t border-white/5 bg-zinc-950">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <Detalhes titulo="Como o seu plano foi calculado">
            <div className="grid gap-6 text-sm leading-relaxed text-zinc-400 sm:grid-cols-2">
              <p>
                <strong className="text-zinc-200">Gasto em repouso:</strong> {fmt(m.tmb)} kcal, pela equação de{" "}
                {m.formula === "katch_mcardle" ? "Katch-McArdle (usa o seu percentual de gordura)" : "Mifflin-St Jeor"}, com seu peso de {fmt(p.dados.pesoKg, 1)} kg,{" "}
                {fmt(p.dados.alturaCm)} cm e {p.dados.idade} anos.
              </p>
              <p>
                <strong className="text-zinc-200">Gasto total:</strong> {fmt(m.get)} kcal, o gasto em repouso multiplicado pelo fator do seu nível de atividade (
                {p.dados.atividade.toLowerCase()}).
              </p>
              <p>
                <strong className="text-zinc-200">Meta:</strong> {fmt(m.kcal)} kcal por dia
                {ajusteKcal !== 0 ? `, ${ajusteKcal < 0 ? "um déficit" : "um superávit"} de ${fmt(Math.abs(ajusteKcal))} kcal` : ""}, dentro dos limites de segurança.
              </p>
              <p>
                <strong className="text-zinc-200">Macros:</strong> {fmt(m.proteinaG / p.dados.pesoKg, 1)} g de proteína por kg de peso, gorduras em{" "}
                {Math.round((kcalG / kcalMacros) * 100)}% das calorias e carboidratos completando o dia. Cada grama do cardápio foi conferida na tabela TACO.
              </p>
            </div>
            {m.avisos.length > 0 && (
              <ul className="mt-6 space-y-2 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm text-amber-100/90">
                {m.avisos.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            )}
            <p className="mt-6 text-xs text-zinc-500">
              A equipe de nutricionistas revisa o plano e, se precisar de algum ajuste, você é avisado. As medidas caseiras são aproximadas: o que vale é o peso em
              gramas.
            </p>
          </Detalhes>
          {p.rodape}
        </div>
      </section>

      {troca && (
        <TrocarAlimento
          alvo={troca}
          dias={dias}
          permitidos={p.permitidos}
          nomeDia={NOMES_DIAS[troca.dia - 1]!}
          onFechar={() => setTroca(null)}
          onConfirmar={confirmarTroca}
        />
      )}

      {(aviso || salvando) && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-5">
          <div
            role="status"
            className={`flex items-center gap-2 rounded-full border px-5 py-3 text-sm shadow-2xl backdrop-blur ${
              aviso?.tipo === "erro" ? "border-red-400/30 bg-red-950/90 text-red-100" : "border-emerald-400/30 bg-zinc-900/95 text-white"
            }`}
          >
            {salvando ? <RefreshCw className="h-4 w-4 animate-spin text-emerald-300" aria-hidden /> : <Check className="h-4 w-4 text-emerald-300" aria-hidden />}
            {salvando ? "Salvando..." : aviso?.texto}
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

function Rosca({ partes, children }: { partes: { v: number; cor: string }[]; children: ReactNode }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  let acum = 0;
  return (
    <div className="relative h-28 w-28 flex-none sm:h-36 sm:w-36">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
        {partes.map((pt, i) => {
          const len = Math.max(0, pt.v * c - 3);
          const el = (
            <circle key={i} cx="64" cy="64" r={r} fill="none" stroke={pt.cor} strokeWidth="12" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acum} strokeLinecap="butt" />
          );
          acum += pt.v * c;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

function Numero({ icone: I, rotulo, valor, nota }: { icone: typeof Flame; rotulo: string; valor: string; nota: string }) {
  return (
    <div className="bg-zinc-950/90 p-5">
      <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-zinc-500">
        <I className="h-3.5 w-3.5 text-emerald-300" aria-hidden /> {rotulo}
      </p>
      <p className="mt-2 text-xl font-semibold text-white sm:text-2xl">{valor}</p>
      <p className="mt-0.5 text-xs text-zinc-500">{nota}</p>
    </div>
  );
}

function Barra({ valor, meta, cor, grossa }: { valor: number; meta: number; cor: string; grossa?: boolean }) {
  const pct = Math.min(100, (valor / Math.max(meta, 1)) * 100);
  return (
    <div className={`mt-2 overflow-hidden rounded-full bg-white/5 ${grossa ? "h-2.5" : "h-1.5"}`}>
      <div className={`h-full rounded-full ${cor}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function BarraMacro({ nome, valor, meta, cor }: { nome: string; valor: number; meta: number; cor: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-zinc-400">{nome}</span>
        <span className="text-zinc-300">
          <span className="font-semibold text-white">{fmt(valor)} g</span> / {fmt(meta)} g
        </span>
      </div>
      <Barra valor={valor} meta={meta} cor={cor} />
    </div>
  );
}

function RefeicaoLivre({ nome, horario }: { nome: string; horario?: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-br from-amber-300/10 via-amber-300/[0.03] to-transparent p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-300/15 text-amber-200">
          <Wine className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-[11px] uppercase tracking-widest text-amber-200/70">{horario ? `≈ ${horario} · ` : ""}Refeição livre</p>
          <p className="text-lg font-semibold text-white">{nome}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-zinc-300">
        Hoje esta refeição é sua: coma o que tiver vontade, com tranquilidade e sem exagero. As outras refeições do dia seguem o plano normalmente.
      </p>
    </div>
  );
}

function CartaoRefeicao({
  nome,
  horario,
  opcoes,
  sel,
  metaKcal,
  onSel,
  onTrocar,
  onDesfazer,
  ocupado,
}: {
  nome: string;
  horario?: string;
  opcoes: DiaSalvo["refeicoes"][number]["opcoes"];
  sel: number;
  metaKcal: number;
  onSel: (o: number) => void;
  onTrocar: (o: number, item: number) => void;
  onDesfazer: (o: number) => void;
  ocupado: boolean;
}) {
  const Icone = iconeRefeicao(nome);
  const op = opcoes[sel] ?? opcoes[0]!;
  const t = totalItens(op.itens);
  const outra = opcoes[sel === 0 ? 1 : 0];
  const tOutra = outra ? totalItens(outra.itens) : null;
  return (
    <article className="rounded-3xl border border-white/10 bg-zinc-900/60 p-5 shadow-xl shadow-black/20 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
            <Icone className="h-5 w-5" aria-hidden />
          </span>
          <div>
            {horario && (
              <p className="flex items-center gap-1 text-[11px] uppercase tracking-widest text-zinc-500">
                <Clock className="h-3 w-3" aria-hidden /> ≈ {horario}
              </p>
            )}
            <h3 className="text-lg font-semibold text-white">{nome}</h3>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-right">
            <span className="block text-lg font-semibold text-white">
              {fmt(t.kcal)} <span className="text-xs font-normal text-zinc-400">kcal</span>
            </span>
            <span className="block text-[11px] text-zinc-500">{Math.round((t.kcal / metaKcal) * 100)}% do dia</span>
          </span>
        </div>
      </header>

      {opcoes.length > 1 && (
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-black/30 p-1 text-sm">
          {opcoes.map((o, i) => (
            <button
              key={i}
              onClick={() => onSel(i)}
              className={`rounded-xl px-3 py-2 font-medium transition ${
                i === sel ? "bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/40" : "text-zinc-400 hover:text-white"
              }`}
            >
              Opção {i === 0 ? "A" : "B"}
              {o.originalItens && <span className="ml-1.5 text-[10px] text-emerald-300/80">• ajustada</span>}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-4 divide-y divide-white/5">
        {op.itens.map((it, k) => {
          const info = infoItem(it.alimentoId);
          const mm = kcalItem(it.alimentoId, it.gramas);
          const trocado = op.originalItens && !op.originalItens.some((x) => x.alimentoId === it.alimentoId);
          const mudou = op.originalItens?.find((x) => x.alimentoId === it.alimentoId)?.gramas;
          return (
            <li key={`${it.alimentoId}-${k}`} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[15px] text-zinc-100">
                  {info?.nome ?? it.alimentoId}
                  {trocado && <span className="rounded-full border border-emerald-400/40 px-2 py-0.5 text-[10px] font-medium text-emerald-300">trocado</span>}
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  <span className="whitespace-nowrap">{fmt(mm.kcal)} kcal</span> · <span className="whitespace-nowrap">P {fmt(mm.proteinaG)} g</span> ·{" "}
                  <span className="whitespace-nowrap">C {fmt(mm.carboidratoG)} g</span> · <span className="whitespace-nowrap">G {fmt(mm.gorduraG)} g</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-white">
                  {it.gramas} g
                  {mudou !== undefined && mudou !== it.gramas && <span className="ml-1 text-[10px] font-normal text-zinc-500 line-through">{mudou} g</span>}
                </p>
                {info && <p className="text-[11px] text-zinc-500">{textoMedida(it.gramas, info.medida)}</p>}
              </div>
              <button
                onClick={() => onTrocar(sel, k)}
                disabled={ocupado}
                aria-label={`Trocar ${info?.nome ?? "alimento"}`}
                className="flex h-9 flex-none items-center gap-1.5 rounded-full border border-white/10 px-3 text-xs font-medium text-zinc-300 transition hover:border-emerald-400/50 hover:text-emerald-200 disabled:opacity-40"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                <span className="hidden sm:inline">Trocar</span>
              </button>
            </li>
          );
        })}
      </ul>

      <footer className="mt-3 rounded-2xl bg-white/[0.04] p-4">
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {[
            ["Proteínas", t.proteinaG, COR.proteina],
            ["Carbos", t.carboidratoG, COR.carbo],
            ["Gorduras", t.gorduraG, COR.gordura],
            ["Fibras", t.fibraG, { barra: "bg-teal-300", texto: "text-teal-200" }],
          ].map(([n, v, c]) => (
            <div key={n as string}>
              <p className={`text-base font-semibold ${(c as { texto: string }).texto}`}>{fmt(v as number)} g</p>
              <p className="text-zinc-500">{n as string}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3 text-[11px] text-zinc-500">
          <span>
            {tOutra ? `Opção ${sel === 0 ? "B" : "A"}: ${fmt(tOutra.kcal)} kcal (equivalente)` : ""}
            {/almo|jant/i.test(nome) ? " · Salada e legumes à vontade" : ""}
          </span>
          {op.originalItens && (
            <button onClick={() => onDesfazer(sel)} disabled={ocupado} className="inline-flex items-center gap-1 text-zinc-400 hover:text-white disabled:opacity-40">
              <Undo2 className="h-3.5 w-3.5" aria-hidden /> Voltar ao original
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

function Agua({ aguaMl, atualLitros }: { aguaMl: number; atualLitros?: number | null }) {
  const copos = Math.ceil(aguaMl / 250);
  const chave = `nutrix-agua-${new Date().toLocaleDateString("sv-SE")}`;
  const [bebidos, setBebidos] = useState(0);
  useEffect(() => {
    setBebidos(Number(localStorage.getItem(chave)) || 0);
  }, [chave]);
  const marcar = (n: number) => {
    const v = n === bebidos ? n - 1 : n;
    setBebidos(v);
    localStorage.setItem(chave, String(v));
  };
  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-sky-400/[0.08] to-transparent p-6">
      <div className="flex items-baseline justify-between">
        <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-zinc-500">
          <GlassWater className="h-3.5 w-3.5 text-sky-300" aria-hidden /> Água de hoje
        </p>
        <p className="text-sm text-zinc-300">
          <span className="font-semibold text-white">{fmt((bebidos * 250) / 1000, 2)} L</span> / {fmt(aguaMl / 1000, 1)} L
        </p>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-2">
        {Array.from({ length: copos }, (_, i) => (
          <button
            key={i}
            onClick={() => marcar(i + 1)}
            aria-label={`${i + 1} copo${i ? "s" : ""}`}
            className={`flex h-10 items-center justify-center rounded-xl border transition ${
              i < bebidos ? "border-sky-300/50 bg-sky-300/20 text-sky-200" : "border-white/10 text-zinc-600 hover:border-white/20"
            }`}
          >
            <Droplets className="h-4 w-4" aria-hidden />
          </button>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-zinc-400">
        Toque num copo a cada 250 ml. Um copo ao acordar e um antes de cada refeição já resolvem boa parte.
        {atualLitros ? ` Hoje você contou que bebe cerca de ${fmt(atualLitros, 1)} L: aumente aos poucos.` : ""}
      </p>
    </div>
  );
}

function Bloco({ icone: I, titulo, children }: { icone: typeof Flame; titulo: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
        <I className="h-5 w-5" aria-hidden />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-white">{titulo}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function ListaCompras({ grupos }: { grupos: ReturnType<typeof listaDeCompras> }) {
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const alternar = (id: string) =>
    setMarcados((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
      {grupos.map((g) => (
        <div key={g.titulo} className="mb-5 break-inside-avoid rounded-3xl border border-white/10 bg-white/[0.03] p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShoppingBasket className="h-4 w-4 text-emerald-300" aria-hidden /> {g.titulo}
          </p>
          <ul className="mt-3 space-y-1">
            {g.itens.map((it) => {
              const ok = marcados.has(it.id);
              return (
                <li key={it.id}>
                  <button onClick={() => alternar(it.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/5">
                    <span
                      className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${ok ? "border-emerald-400 bg-emerald-400 text-zinc-950" : "border-white/20"}`}
                    >
                      {ok && <Check className="h-3.5 w-3.5" aria-hidden />}
                    </span>
                    <span className={`flex-1 text-sm ${ok ? "text-zinc-500 line-through" : "text-zinc-200"}`}>{it.nome}</span>
                    <span className="text-right">
                      <span className="block text-sm font-medium text-white">{textoPeso(it.gramas)}</span>
                      {it.medida && <span className="block text-[11px] text-zinc-500">{it.medida}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Detalhes({ titulo, children }: { titulo: string; children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03]">
      <button onClick={() => setAberto((a) => !a)} className="flex w-full items-center justify-between gap-4 p-6 text-left">
        <span className="flex items-center gap-3 text-lg font-semibold text-white">
          <Flame className="h-5 w-5 text-emerald-300" aria-hidden /> {titulo}
        </span>
        <ChevronDown className={`h-5 w-5 text-zinc-400 transition ${aberto ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {aberto && <div className="border-t border-white/10 p-6">{children}</div>}
    </div>
  );
}
