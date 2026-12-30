"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { EstadoLuna } from "./Esfera";

const ALTURA: Record<EstadoLuna, number> = { parada: 0.16, ouvindo: 0.5, pensando: 0.28, falando: 0.7 };

/** Onda de voz feita de traços finos, que sobe quando alguém fala. É ilustrativa: não lê o microfone. */
export default function Onda({ estado, nivel, className = "" }: { estado: EstadoLuna; nivel: RefObject<number>; className?: string }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const estadoRef = useRef(estado);
  estadoRef.current = estado;

  useEffect(() => {
    const cv = tela.current;
    const c = cv?.getContext("2d");
    if (!cv || !c) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const L = 640;
    const A = 160;
    const cor = c.createLinearGradient(0, 0, L, 0);
    [[0, "rgba(43,214,123,0)"], [0.25, "rgba(43,214,123,.55)"], [0.5, "rgba(190,255,228,.95)"], [0.75, "rgba(56,189,248,.55)"], [1, "rgba(56,189,248,0)"]].forEach(([p, v]) =>
      cor.addColorStop(p as number, v as string),
    );
    let alt = 0.16;
    let q = 0;
    const desenhar = (ms: number) => {
      const t = ms / 1000;
      alt += (Math.min(1, ALTURA[estadoRef.current] + nivel.current * 0.35) - alt) * 0.08;
      c.clearRect(0, 0, L, A);
      c.strokeStyle = cor;
      c.lineWidth = 1.6;
      c.beginPath();
      for (let x = 4; x < L; x += 5) {
        const k = x / L;
        const env = Math.pow(Math.sin(Math.PI * k), 1.6);
        const s = Math.abs(Math.sin(k * 11 + t * 1.6) * 0.5 + Math.sin(k * 23 - t * 2.3) * 0.3 + Math.sin(k * 5 + t * 0.9) * 0.45);
        const h = 2 + env * alt * (0.18 + s) * A * 0.72;
        const base = A * 0.68 + Math.sin(k * 7 + t) * 5 * env;
        c.moveTo(x, base - h);
        c.lineTo(x, base + h * 0.22);
      }
      c.stroke();
      if (!parado) q = requestAnimationFrame(desenhar);
    };
    q = requestAnimationFrame(desenhar);
    return () => cancelAnimationFrame(q);
  }, [nivel]);

  return <canvas ref={tela} width={640} height={160} className={className} aria-hidden />;
}
