"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownRight, ArrowUpRight, CalendarCheck, Camera, Check, Flame, ImagePlus, Loader2, Minus, Ruler, Scale, Sparkles, Trash2, X } from "lucide-react";
import Palavras from "@/components/cinema/Palavras";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { MAX_FOTOS, MEDIDAS, type ChaveMedida } from "@/lib/progresso/ajustar";
import type { DadosCheckin, ResultadoCheckin } from "./actions";
import { resumir, type Atleta } from "@/lib/cartao/resumo";
import Compartilhar from "./Compartilhar";
import GraficoPeso from "./GraficoPeso";

export interface Registro {
  id: string;
  data: string; // yyyy-mm-dd
  pesoKg: number | null;
  medidas: Record<string, number>;
  adesao: number | null;
  fotos: { caminho: string; url: string | null }[];
  planoAjustado: boolean;
}

export interface Ajuste {
  data: string;
  acao: string;
  kcalAntes: number | null;
  kcalDepois: number | null;
}

interface Props {
  userId: string;
  nome?: string;
  objetivo: string;
  /** Quem corre no cartão de conquistas; a pessoa pode trocar. */
  atleta: Atleta;
  inicio: { data: string; pesoKg: number; medidas: Record<string, number> };
  pesoDesejadoKg: number | null;
  kcalAtual: number | null;
  registros: Registro[];
  ajustes: Ajuste[];
  hoje: string;
  salvar: (d: DadosCheckin) => Promise<ResultadoCheckin>;
  apagarFoto: (caminho: string) => Promise<{ ok: boolean }>;
}

const fmt = (n: number, casas = 0) => n.toLocaleString("pt-BR", { maximumFractionDigits: casas, minimumFractionDigits: 0 });
const DIA = 86_400_000;
const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);
const somarDias = (d: string, n: number) => new Date(Date.parse(d) + n * DIA).toISOString().slice(0, 10);
export const dataCurta = (d: string) => {
  const [, m, dia] = d.split("-");
  return `${dia}/${m}`;
};

const ADESAO = [
  { valor: 0.25, nome: "Pouco", nota: "segui menos da metade" },
  { valor: 0.5, nome: "Metade", nota: "uns dias sim, outros não" },
  { valor: 0.8, nome: "Quase tudo", nota: "escapei uma ou duas vezes" },
  { valor: 1, nome: "Tudo", nota: "segui o plano a semana toda" },
];

const POSES = ["Frente", "Lado", "Costas"];

/** Reduz a foto no navegador (lado maior 1600 px, JPEG) antes de enviar. */
async function comprimir(arquivo: File): Promise<Blob> {
  const img = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * escala);
  c.height = Math.round(img.height * escala);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("foto"))), "image/jpeg", 0.85));
}

export default function Progresso(p: Props) {
  const router = useRouter();
  const ultimo = [...p.registros].reverse().find((r) => r.pesoKg != null) ?? null;
  const pesoAtual = ultimo?.pesoKg ?? p.inicio.pesoKg;
  const variacao = pesoAtual - p.inicio.pesoKg;
  const ultimaData = p.registros.at(-1)?.data ?? null;
  const proximo = ultimaData ? somarDias(ultimaData, 7) : p.hoje;
  const faltam = diasEntre(p.hoje, proximo);
  const feitoHoje = ultimaData === p.hoje ? p.registros.at(-1)! : null;

  const pontos = useMemo(
    () => [
      { data: p.inicio.data, pesoKg: p.inicio.pesoKg, rotulo: "Início" },
      ...p.registros.filter((r) => r.pesoKg != null && r.data !== p.inicio.data).map((r) => ({ data: r.data, pesoKg: r.pesoKg!, rotulo: dataCurta(r.data) })),
    ],
    [p.inicio, p.registros],
  );

  const resumo = useMemo(
    () =>
      resumir(
        { data: p.inicio.data, pesoKg: p.inicio.pesoKg, cinturaCm: p.inicio.medidas.cinturaCm ?? null },
        p.registros.map((r) => ({ data: r.data, adesao: r.adesao, pesoKg: r.pesoKg, cinturaCm: r.medidas.cinturaCm ?? null })),
        p.hoje,
      ),
    [p.inicio, p.registros, p.hoje],
  );

  return (
    <>
      {/* Topo */}
      <section className="relative overflow-hidden">
        <div className="nx-piso opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-28 lg:pt-36">
          <span className="nx-selo nx-entra">
            <span className="nx-ponto" aria-hidden /> Check-in semanal
          </span>
          <h1 className="mt-6 font-[family-name:var(--font-inter)] text-[2.6rem] font-bold leading-[1.03] tracking-[-0.035em] sm:text-6xl" style={{ perspective: "800px" }}>
            <Palavras className="nx-texto-prata" texto={p.nome ? `${p.nome}, seu progresso,` : "Seu progresso,"} />
            <Palavras className="nx-texto-luz" texto="semana a semana." inicio={3} />
          </h1>
          <p className="nx-entra mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg" style={{ "--atraso": "500ms" } as React.CSSProperties}>
            Uma vez por semana, registre seu peso, suas medidas e, se quiser, fotos. A NutriX acompanha a tendência e, quando precisa, ajusta as quantidades do
            seu plano aos poucos para {p.objetivo.toLowerCase()}. Os alimentos continuam os mesmos.
          </p>

          <div className="nx-entra mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4" style={{ "--atraso": "650ms" } as React.CSSProperties}>
            <Numero icone={Scale} rotulo="Peso atual" valor={`${fmt(pesoAtual, 1)} kg`} nota={ultimo ? `em ${dataCurta(ultimo.data)}` : "do questionário"} />
            <Numero
              icone={variacao < 0 ? ArrowDownRight : variacao > 0 ? ArrowUpRight : Minus}
              rotulo="Desde o início"
              valor={variacao === 0 ? "0 kg" : `${variacao > 0 ? "+" : "−"}${fmt(Math.abs(variacao), 1)} kg`}
              nota={p.pesoDesejadoKg ? `meta: ${fmt(p.pesoDesejadoKg, 1)} kg` : `começou com ${fmt(p.inicio.pesoKg, 1)} kg`}
            />
            <Numero
              icone={CalendarCheck}
              rotulo="Próximo check-in"
              valor={faltam <= 0 ? "Hoje" : faltam === 1 ? "Amanhã" : `Em ${faltam} dias`}
              nota={`${p.registros.length} ${p.registros.length === 1 ? "check-in feito" : "check-ins feitos"}`}
            />
            <Numero icone={Flame} rotulo="Meta do plano" valor={p.kcalAtual ? `${fmt(p.kcalAtual)} kcal` : "—"} nota={p.ajustes.length ? `${p.ajustes.length} ajuste${p.ajustes.length > 1 ? "s" : ""} até agora` : "por dia, sem ajustes ainda"} />
          </div>
        </div>
      </section>

      {/* Check-in e gráfico */}
      <section className="border-t border-white/5">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 lg:grid-cols-[0.95fr_1.05fr] [&>*]:min-w-0">
          <Checkin {...p} ultimo={ultimo} feitoHoje={feitoHoje} faltam={faltam} aoSalvar={() => router.refresh()} />

          <div id="evolucao" className="scroll-mt-24 space-y-6">
            <div className="nx-borda nx-vidro-forte rounded-[2rem] p-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Evolução do peso</p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                    {pontos.length < 2 ? "Seu gráfico começa aqui" : variacao < 0 ? `${fmt(Math.abs(variacao), 1)} kg a menos` : variacao > 0 ? `${fmt(variacao, 1)} kg a mais` : "Peso estável"}
                  </h2>
                </div>
                {pontos.length >= 2 && <p className="text-xs text-zinc-500">em {diasEntre(pontos[0]!.data, pontos.at(-1)!.data)} dias</p>}
              </div>
              <GraficoPeso pontos={pontos} meta={p.pesoDesejadoKg} />
            </div>

            <Medidas inicio={p.inicio} registros={p.registros} />

            {p.ajustes.length > 0 && (
              <div className="nx-vidro rounded-3xl p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Ajustes do plano</p>
                <ul className="mt-4 space-y-3">
                  {p.ajustes.map((a, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <span className={`mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full ${a.acao === "reduzir" ? "bg-nx-ciano/15 text-nx-ciano" : "bg-nx-verde/15 text-nx-verde"}`}>
                        {a.acao === "reduzir" ? <ArrowDownRight className="h-4 w-4" aria-hidden /> : <ArrowUpRight className="h-4 w-4" aria-hidden />}
                      </span>
                      <div>
                        <p className="text-white">
                          {a.kcalAntes && a.kcalDepois ? `${fmt(a.kcalAntes)} → ${fmt(a.kcalDepois)} kcal por dia` : a.acao === "reduzir" ? "Calorias reduzidas" : "Calorias aumentadas"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {dataCurta(a.data)} · {a.acao === "reduzir" ? "peso parado, quantidades um pouco menores" : "ritmo rápido demais, quantidades um pouco maiores"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {resumo && <Compartilhar resumo={resumo} atletaInicial={p.atleta} />}

      <Fotos registros={p.registros} apagarFoto={p.apagarFoto} aoApagar={() => router.refresh()} />
    </>
  );
}

/* ------------------------------------------------------------------ */

function Checkin(
  p: Props & { ultimo: Registro | null; feitoHoje: Registro | null; faltam: number; aoSalvar: () => void },
) {
  const base = p.feitoHoje;
  const [peso, setPeso] = useState(base?.pesoKg != null ? String(base.pesoKg).replace(".", ",") : "");
  const [adesao, setAdesao] = useState<number | null>(base?.adesao ?? null);
  const [medidas, setMedidas] = useState<Partial<Record<ChaveMedida, string>>>(() =>
    Object.fromEntries(Object.entries(base?.medidas ?? {}).map(([k, v]) => [k, String(v).replace(".", ",")])),
  );
  const [verMedidas, setVerMedidas] = useState(!!base && Object.keys(base.medidas).length > 0);
  const [dificuldades, setDificuldades] = useState("");
  const [fotos, setFotos] = useState<({ caminho: string; url: string | null } | null)[]>(() =>
    POSES.map((_, i) => base?.fotos[i] ?? null),
  );
  const [enviando, setEnviando] = useState<number | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Extract<ResultadoCheckin, { ok: true }> | null>(null);
  const [pendente, iniciar] = useTransition();
  const entradas = useRef<(HTMLInputElement | null)[]>([]);

  const referencia = p.ultimo?.medidas && Object.keys(p.ultimo.medidas).length ? p.ultimo.medidas : p.inicio.medidas;
  const num = (s: string | undefined) => (s ? Number(s.replace(",", ".")) : NaN);

  async function enviarFoto(i: number, arquivo: File | undefined) {
    if (!arquivo) return;
    setErro(null);
    setEnviando(i);
    try {
      const blob = await comprimir(arquivo);
      const caminho = `${p.userId}/${crypto.randomUUID()}.jpg`;
      const sb = criarClienteNavegador();
      const { error } = await sb.storage.from("progresso").upload(caminho, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      const antiga = fotos[i];
      // Foto trocada antes de salvar: a anterior (ainda não salva) sai do armazenamento.
      if (antiga && !base?.fotos.some((f) => f.caminho === antiga.caminho)) await sb.storage.from("progresso").remove([antiga.caminho]);
      setFotos((f) => f.map((x, k) => (k === i ? { caminho, url: URL.createObjectURL(blob) } : x)));
    } catch {
      setErro("Não foi possível enviar a foto. Tente uma imagem JPG ou PNG.");
    } finally {
      setEnviando(null);
    }
  }

  async function tirarFoto(i: number) {
    const f = fotos[i];
    if (!f) return;
    if (!base?.fotos.some((x) => x.caminho === f.caminho)) await criarClienteNavegador().storage.from("progresso").remove([f.caminho]);
    setFotos((x) => x.map((y, k) => (k === i ? null : y)));
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    const pesoKg = num(peso);
    if (!Number.isFinite(pesoKg)) return setErro("Informe seu peso de hoje.");
    if (adesao == null) return setErro("Conte quanto do plano você conseguiu seguir.");
    const m: Partial<Record<ChaveMedida, number>> = {};
    for (const [k] of MEDIDAS) if (medidas[k]) m[k] = num(medidas[k]);
    iniciar(async () => {
      const r = await p.salvar({ pesoKg, adesao, medidas: m, dificuldades, fotos: fotos.flatMap((f) => (f ? [f.caminho] : [])).slice(0, MAX_FOTOS) });
      if (!r.ok) return setErro(r.erro);
      setResultado(r);
      p.aoSalvar();
    });
  }

  if (resultado)
    return (
      <div id="checkin" className="nx-borda nx-vidro-forte scroll-mt-24 self-start rounded-[2rem] p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-nx-verde/15 text-nx-verde">
          {resultado.ajustado ? <Sparkles className="h-6 w-6" aria-hidden /> : <Check className="h-6 w-6" aria-hidden />}
        </span>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-white">{resultado.ajustado ? "Plano ajustado" : "Check-in salvo"}</h2>
        <p className="mt-3 leading-relaxed text-zinc-300">{resultado.mensagem}</p>
        {resultado.ajustado && resultado.kcalAntes && resultado.kcalDepois && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/5 p-4 text-sm">
            <span className="text-zinc-400 line-through">{fmt(resultado.kcalAntes)} kcal</span>
            <span className="text-zinc-500">→</span>
            <span className="text-lg font-semibold text-white">{fmt(resultado.kcalDepois)} kcal por dia</span>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#compartilhar" className={`${resultado.ajustado ? "nx-botao-vidro" : "nx-botao"} px-5 py-2.5 text-sm`}>
            Compartilhar minha conquista
          </a>
          {resultado.ajustado && (
            <a href="/app#cardapio" className="nx-botao px-5 py-2.5 text-sm">
              Ver o plano ajustado
            </a>
          )}
          <button type="button" onClick={() => setResultado(null)} className="nx-botao-vidro px-5 py-2.5 text-sm">
            Editar o check-in de hoje
          </button>
        </div>
      </div>
    );

  return (
    <form id="checkin" onSubmit={enviar} className="nx-borda nx-vidro-forte scroll-mt-24 self-start rounded-[2rem] p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Check-in da semana</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">{base ? "Você já fez o check-in hoje" : "Como foi a sua semana?"}</h2>
      <p className="mt-2 text-sm text-zinc-400">
        {base
          ? "Pode corrigir os dados abaixo. Ao salvar, o check-in de hoje é substituído."
          : p.faltam > 0
            ? `O ideal é fazer uma vez por semana, no mesmo dia e horário. Seu próximo é em ${p.faltam} ${p.faltam === 1 ? "dia" : "dias"}, mas você pode registrar agora.`
            : "Pese-se de manhã, em jejum, depois de ir ao banheiro. Assim as semanas ficam comparáveis."}
      </p>

      <label className="mt-6 block text-sm font-medium text-zinc-200">
        Peso de hoje
        <div className="relative mt-2">
          <input
            className="nx-campo pr-12 text-lg"
            inputMode="decimal"
            placeholder={fmt(p.ultimo?.pesoKg ?? p.inicio.pesoKg, 1)}
            value={peso}
            onChange={(e) => setPeso(e.target.value.replace(/[^\d.,]/g, ""))}
            aria-label="Peso em quilos"
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">kg</span>
        </div>
      </label>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-zinc-200">Quanto do plano você conseguiu seguir?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {ADESAO.map((a) => {
            const ativo = adesao === a.valor;
            return (
              <button
                key={a.valor}
                type="button"
                onClick={() => setAdesao(a.valor)}
                aria-pressed={ativo}
                className={`rounded-2xl border p-3 text-left transition ${ativo ? "border-nx-verde/60 bg-nx-verde/10" : "border-white/10 bg-white/[0.03] hover:border-white/25"}`}
              >
                <span className="flex items-center justify-between text-sm font-semibold text-white">
                  {a.nome} {ativo && <Check className="h-4 w-4 text-nx-verde" aria-hidden />}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{a.nota}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6">
        <button type="button" onClick={() => setVerMedidas((v) => !v)} className="flex w-full items-center justify-between text-sm font-medium text-zinc-200">
          <span className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-nx-ciano" aria-hidden /> Medidas (opcional)
          </span>
          <span className="text-xs text-zinc-500">{verMedidas ? "esconder" : "adicionar"}</span>
        </button>
        {verMedidas && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {MEDIDAS.map(([k, nome]) => (
              <label key={k} className="text-xs text-zinc-400">
                {nome}
                <div className="relative mt-1">
                  <input
                    className="nx-campo pr-10"
                    inputMode="decimal"
                    placeholder={referencia[k] != null ? fmt(referencia[k]!, 1) : ""}
                    value={medidas[k] ?? ""}
                    onChange={(e) => setMedidas((m) => ({ ...m, [k]: e.target.value.replace(/[^\d.,]/g, "") }))}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">cm</span>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        <p className="flex items-center gap-2 text-sm font-medium text-zinc-200">
          <Camera className="h-4 w-4 text-nx-violeta" aria-hidden /> Fotos de progresso (opcional)
        </p>
        <p className="mt-1 text-xs text-zinc-500">Só você vê. Ficam guardadas de forma privada e você pode apagar quando quiser.</p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {POSES.map((pose, i) => {
            const f = fotos[i];
            return (
              <div key={pose} className="relative">
                <button
                  type="button"
                  onClick={() => entradas.current[i]?.click()}
                  className="group relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-white/[0.03] text-zinc-500 transition hover:border-white/30"
                >
                  {f?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.url} alt={`Foto de ${pose.toLowerCase()}`} className="absolute inset-0 h-full w-full object-cover" />
                  ) : enviando === i ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  ) : (
                    <ImagePlus className="h-5 w-5 group-hover:text-zinc-300" aria-hidden />
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-4 text-[11px] text-zinc-200">{pose}</span>
                </button>
                {f && (
                  <button type="button" onClick={() => tirarFoto(i)} aria-label={`Remover foto de ${pose.toLowerCase()}`} className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-zinc-200 hover:text-white">
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
                <input
                  ref={(el) => {
                    entradas.current[i] = el;
                  }}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    enviarFoto(i, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <label className="mt-6 block text-sm font-medium text-zinc-200">
        Teve alguma dificuldade? (opcional)
        <textarea
          className="nx-campo mt-2 min-h-[80px] resize-y text-sm"
          maxLength={500}
          placeholder="Ex.: fome à noite, muitos compromissos fora de casa..."
          value={dificuldades}
          onChange={(e) => setDificuldades(e.target.value)}
        />
      </label>

      {erro && <p className="mt-4 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] p-3 text-sm text-amber-100">{erro}</p>}

      <button className="nx-botao mt-6 w-full justify-center px-6 py-3" disabled={pendente || enviando != null}>
        {pendente ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Analisando sua semana...
          </>
        ) : (
          "Salvar check-in"
        )}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function Medidas({ inicio, registros }: { inicio: Props["inicio"]; registros: Registro[] }) {
  const linhas = [{ data: inicio.data, rotulo: "Início", pesoKg: inicio.pesoKg as number | null, medidas: inicio.medidas, adesao: null as number | null }, ...registros.map((r) => ({ ...r, rotulo: dataCurta(r.data) }))];
  const colunas = MEDIDAS.filter(([k]) => linhas.some((l) => l.medidas?.[k] != null));
  if (linhas.length < 2) return null;
  const ultimas = linhas.slice(-6);
  return (
    <div className="nx-vidro overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between px-6 pt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Histórico</p>
        {linhas.length > 6 && <p className="text-xs text-zinc-500">últimos 6 registros</p>}
      </div>
      <div className="overflow-x-auto px-3 pb-4 pt-2">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-widest text-zinc-500">
              <th className="px-3 py-2 font-medium">Data</th>
              <th className="px-3 py-2 text-right font-medium">Peso</th>
              {colunas.map(([k, nome]) => (
                <th key={k} className="px-3 py-2 text-right font-medium">
                  {nome}
                </th>
              ))}
              <th className="px-3 py-2 text-right font-medium">Plano</th>
            </tr>
          </thead>
          <tbody>
            {ultimas.map((l) => (
              <tr key={l.data + l.rotulo} className="border-t border-white/5 text-zinc-300">
                <td className="px-3 py-2.5 text-white">{l.rotulo}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">{l.pesoKg != null ? `${fmt(l.pesoKg, 1)} kg` : "—"}</td>
                {colunas.map(([k]) => (
                  <td key={k} className="px-3 py-2.5 text-right tabular-nums">
                    {l.medidas?.[k] != null ? fmt(l.medidas[k]!, 1) : "—"}
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right text-zinc-400">{l.adesao != null ? `${Math.round(l.adesao * 100)}%` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Fotos({ registros, apagarFoto, aoApagar }: { registros: Registro[]; apagarFoto: Props["apagarFoto"]; aoApagar: () => void }) {
  const comFotos = registros.filter((r) => r.fotos.some((f) => f.url));
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const [, iniciar] = useTransition();
  if (!comFotos.length) return null;
  const primeiro = comFotos[0]!;
  const ultimo = comFotos.at(-1)!;

  return (
    <section id="fotos" className="scroll-mt-24 border-t border-white/5">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Fotos de progresso</p>
        <h2 className="mt-3 font-[family-name:var(--font-inter)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {comFotos.length > 1 ? "Antes e agora" : "Seu ponto de partida"}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">Visíveis só para você. Os links das fotos expiram em uma hora.</p>

        {comFotos.length > 1 && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-xl">
            {[primeiro, ultimo].map((r, i) => (
              <figure key={r.id} className="nx-borda overflow-hidden rounded-3xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.fotos.find((f) => f.url)!.url!} alt={i === 0 ? "Primeira foto" : "Foto mais recente"} className="aspect-[3/4] w-full object-cover" />
                <figcaption className="bg-nx-noite/80 px-4 py-2 text-xs text-zinc-300">
                  {i === 0 ? "Antes" : "Agora"} · {dataCurta(r.data)}
                  {r.pesoKg != null && ` · ${fmt(r.pesoKg, 1)} kg`}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="mt-8 space-y-6">
          {[...comFotos].reverse().map((r) => (
            <div key={r.id}>
              <p className="text-sm text-zinc-400">
                <span className="font-medium text-white">{dataCurta(r.data)}</span>
                {r.pesoKg != null && ` · ${fmt(r.pesoKg, 1)} kg`}
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {r.fotos.map(
                  (f) =>
                    f.url && (
                      <div key={f.caminho} className="relative h-40 w-30 overflow-hidden rounded-2xl border border-white/10 sm:h-48 sm:w-36">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f.url} alt={`Foto de ${dataCurta(r.data)}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            if (confirmar !== f.caminho) return setConfirmar(f.caminho);
                            iniciar(async () => {
                              await apagarFoto(f.caminho);
                              setConfirmar(null);
                              aoApagar();
                            });
                          }}
                          className={`absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full px-2 py-1 text-[11px] ${confirmar === f.caminho ? "bg-red-500/80 text-white" : "bg-black/60 text-zinc-200 hover:text-white"}`}
                          aria-label="Apagar foto"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden /> {confirmar === f.caminho && "Apagar?"}
                        </button>
                      </div>
                    ),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Numero({ icone: I, rotulo, valor, nota }: { icone: typeof Flame; rotulo: string; valor: string; nota: string }) {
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
