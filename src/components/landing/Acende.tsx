"use client";

import { useEffect, useRef } from "react";

/** Frase grande que acende palavra por palavra conforme a página rola. */
export default function Acende({ frases }: { frases: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const palavras = [...el.querySelectorAll<HTMLElement>("i")];
    const pintar = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -vh || r.top > vh * 1.5) return;
      const p = (vh * 0.82 - r.top) / (r.height + vh * 0.3);
      palavras.forEach((w, i) => {
        w.style.opacity = String(Math.min(1, Math.max(0.13, (p * (palavras.length + 5) - i) / 5)));
      });
    };
    pintar();
    window.addEventListener("scroll", pintar, { passive: true });
    window.addEventListener("resize", pintar);
    return () => {
      window.removeEventListener("scroll", pintar);
      window.removeEventListener("resize", pintar);
    };
  }, []);
  return (
    <div ref={ref} className="lp-acende">
      {frases.map((f) => (
        <p key={f}>
          {f.split(" ").map((w, i) => (
            <i key={i}>{w} </i>
          ))}
        </p>
      ))}
    </div>
  );
}
