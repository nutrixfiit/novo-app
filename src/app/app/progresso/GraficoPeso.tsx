"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface Ponto {
  data: string; // yyyy-mm-dd
  pesoKg: number;
  rotulo: string;
}

const fmt = (n: number, casas = 1) =>
  n.toLocaleString("pt-BR", {
    maximumFractionDigits: casas,
    minimumFractionDigits: 0,
  });
const VERDE = "#2bd67b";
const M = { t: 16, r: 16, b: 28, l: 44 };

/** Linha do peso ao longo do tempo (uma série, sem legenda). Passe o dedo ou o mouse para ver cada pesagem. */
export default function GraficoPeso({
  pontos,
  meta,
}: {
  pontos: Ponto[];
  meta: number | null;
}) {
  const [foco, setFoco] = useState<number | null>(null);
  // O desenho usa a largura real da caixa: textos com o mesmo tamanho no celular e no computador.
  const caixa = useRef<HTMLDivElement>(null);
  const [L, setL] = useState(640);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const o = new ResizeObserver(([e]) =>
      setL(Math.max(260, Math.round(e!.contentRect.width))),
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const A = L < 480 ? 220 : 260;

  const g = useMemo(() => {
    if (pontos.length < 2) return null;
    const ts = pontos.map((p) => Date.parse(p.data));
    const t0 = ts[0]!;
    const t1 = Math.max(ts.at(-1)!, t0 + 86_400_000);
    const pesos = pontos.map((p) => p.pesoKg);
    let min = Math.min(...pesos);
    let max = Math.max(...pesos);
    // A meta entra no gráfico só se estiver perto (senão achata a linha).
    const mostraMeta = meta != null && meta >= min - 4 && meta <= max + 4;
    if (mostraMeta) {
      min = Math.min(min, meta!);
      max = Math.max(max, meta!);
    }
    const folga = Math.max(0.5, (max - min) * 0.15);
    const passo =
      max - min + 2 * folga > 8 ? 2 : max - min + 2 * folga > 3 ? 1 : 0.5;
    const yMin = Math.floor((min - folga) / passo) * passo;
    const yMax = Math.ceil((max + folga) / passo) * passo;
    const x = (t: number) => M.l + ((t - t0) / (t1 - t0)) * (L - M.l - M.r);
    const y = (v: number) =>
      M.t + (1 - (v - yMin) / (yMax - yMin)) * (A - M.t - M.b);
    const ticks: number[] = [];
    const nTicks = (yMax - yMin) / passo;
    const salto = Math.ceil(nTicks / 4);
    for (let v = yMin; v <= yMax + 1e-9; v += passo * salto)
      ticks.push(Math.round(v * 10) / 10);
    const xy = pontos.map((p, i) => ({ ...p, x: x(ts[i]!), y: y(p.pesoKg) }));
    const linha = xy
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const area = `${linha} L${xy.at(-1)!.x.toFixed(1)},${A - M.b} L${xy[0]!.x.toFixed(1)},${A - M.b} Z`;
    return { xy, linha, area, ticks, y, mostraMeta };
  }, [pontos, meta, L, A]);

  return (
    <div ref={caixa} className="mt-6">
      {g ? desenho() : vazio()}
    </div>
  );

  function vazio() {
    return (
      <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 text-center">
        <p className="text-sm text-zinc-300">
          Faça o primeiro check-in para ver sua linha.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Ponto de partida: {fmt(pontos[0]?.pesoKg ?? 0)} kg
        </p>
      </div>
    );
  }

  function desenho() {
    if (!g) return null;
    const f = foco != null ? g.xy[foco]! : null;
    const rotulosX =
      g.xy.length <= (L < 480 ? 4 : 7)
        ? g.xy.map((_, i) => i)
        : [0, Math.floor((g.xy.length - 1) / 2), g.xy.length - 1];

    return (
      <div className="relative">
        <svg
          viewBox={`0 0 ${L} ${A}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`Peso de ${fmt(pontos[0]!.pesoKg)} kg em ${pontos[0]!.rotulo} até ${fmt(pontos.at(-1)!.pesoKg)} kg em ${pontos.at(-1)!.rotulo}`}
          onPointerLeave={() => setFoco(null)}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * L;
            let melhor = 0;
            g.xy.forEach((p, i) => {
              if (Math.abs(p.x - px) < Math.abs(g.xy[melhor]!.x - px))
                melhor = i;
            });
            setFoco(melhor);
          }}
        >
          <defs>
            <linearGradient id="nx-area-peso" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={VERDE} stopOpacity="0.18" />
              <stop offset="100%" stopColor={VERDE} stopOpacity="0" />
            </linearGradient>
          </defs>
          {g.ticks.map((t) => (
            <g key={t}>
              <line
                x1={M.l}
                x2={L - M.r}
                y1={g.y(t)}
                y2={g.y(t)}
                stroke="rgba(255,255,255,0.06)"
              />
              <text
                x={M.l - 8}
                y={g.y(t)}
                dy="0.32em"
                textAnchor="end"
                fontSize="11"
                fill="#71717a"
              >
                {fmt(t)}
              </text>
            </g>
          ))}
          {g.mostraMeta && (
            <g>
              <line
                x1={M.l}
                x2={L - M.r}
                y1={g.y(meta!)}
                y2={g.y(meta!)}
                stroke="#a1a1aa"
                strokeDasharray="4 5"
                strokeOpacity="0.6"
              />
              <text
                x={L - M.r}
                y={g.y(meta!) - 6}
                textAnchor="end"
                fontSize="11"
                fill="#a1a1aa"
              >
                meta {fmt(meta!)} kg
              </text>
            </g>
          )}
          <path d={g.area} fill="url(#nx-area-peso)" />
          <path
            d={g.linha}
            fill="none"
            stroke={VERDE}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {f && (
            <line
              x1={f.x}
              x2={f.x}
              y1={M.t}
              y2={A - M.b}
              stroke="rgba(255,255,255,0.25)"
            />
          )}
          {g.xy.map((p, i) => (
            <circle
              key={p.data}
              cx={p.x}
              cy={p.y}
              r={foco === i ? 5.5 : 4}
              fill={VERDE}
              stroke="#080a12"
              strokeWidth="2"
            />
          ))}
          {rotulosX.map((i) => {
            const p = g.xy[i]!;
            return (
              <text
                key={p.data}
                x={p.x}
                y={A - 8}
                textAnchor={
                  i === 0 ? "start" : i === g.xy.length - 1 ? "end" : "middle"
                }
                fontSize="11"
                fill="#71717a"
              >
                {p.rotulo}
              </text>
            );
          })}
          {/* Rótulo direto só no último ponto */}
          {!f && (
            <text
              x={g.xy.at(-1)!.x - 8}
              y={g.xy.at(-1)!.y - 10}
              textAnchor="end"
              fontSize="12"
              fontWeight="600"
              fill="#ffffff"
            >
              {fmt(g.xy.at(-1)!.pesoKg)} kg
            </text>
          )}
        </svg>
        {f && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-xl border border-white/10 bg-nx-noite/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
            style={{
              left: `${(f.x / L) * 100}%`,
              top: `${(f.y / A) * 100}%`,
              marginTop: -12,
            }}
          >
            <p className="text-zinc-400">
              {f.rotulo === "Início" ? "Início" : f.rotulo}
            </p>
            <p className="font-semibold text-white">{fmt(f.pesoKg)} kg</p>
          </div>
        )}
      </div>
    );
  }
}
