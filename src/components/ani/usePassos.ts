"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { rolarPara } from "./rolagem";

gsap.registerPlugin(ScrollTrigger);

/** Seção presa na tela que avança por `n` passos conforme a rolagem. */
export function usePassos(n: number) {
  const secao = useRef<HTMLElement>(null);
  const [passo, setPasso] = useState(0);
  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const t = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => {
        el.style.setProperty("--p", s.progress.toFixed(4));
        setPasso(Math.min(n - 1, Math.floor(s.progress * n)));
      },
    });
    return () => t.kill();
  }, [n]);
  const ir = useCallback(
    (i: number) => {
      const el = secao.current;
      if (!el) return;
      const topo = el.getBoundingClientRect().top + window.scrollY;
      rolarPara(topo + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / n));
    },
    [n],
  );
  return { secao, passo, ir };
}
