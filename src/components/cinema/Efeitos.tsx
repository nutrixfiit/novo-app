"use client";

import { useEffect } from "react";

/**
 * Efeitos de página, num só lugar e sem bibliotecas:
 * - [data-revelar]: aparece ao entrar na tela;
 * - [data-contar]: número sobe de 0 até o valor;
 * - .nx-spot: luz que segue o mouse;
 * - [data-tilt]: inclinação 3D leve com o mouse (só em computador).
 */
export default function Efeitos() {
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add("cine");
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouseFino = window.matchMedia("(pointer: fine)").matches;

    const contar = (el: HTMLElement) => {
      const alvo = Number(el.dataset.contar);
      const sufixo = el.dataset.sufixo ?? "";
      if (!Number.isFinite(alvo) || reduzido) return;
      const inicio = performance.now();
      const dur = 1400;
      const passo = (t: number) => {
        const k = Math.min(1, (t - inicio) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = `${Math.round(alvo * e).toLocaleString("pt-BR")}${sufixo}`;
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };

    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add("visto");
          if (el.dataset.contar) contar(el);
          obs.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const observar = () =>
      document.querySelectorAll<HTMLElement>("[data-revelar]:not(.visto), [data-contar]:not(.visto)").forEach((el) => obs.observe(el));
    observar();
    // Conteúdo que aparece depois (troca de dia no painel, etapas do questionário)
    const mut = new MutationObserver(() => observar());
    mut.observe(document.body, { childList: true, subtree: true });

    const mover = (ev: PointerEvent) => {
      const alvo = (ev.target as HTMLElement | null)?.closest?.<HTMLElement>(".nx-spot");
      if (alvo) {
        const r = alvo.getBoundingClientRect();
        alvo.style.setProperty("--mx", `${ev.clientX - r.left}px`);
        alvo.style.setProperty("--my", `${ev.clientY - r.top}px`);
      }
      if (!mouseFino || reduzido) return;
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const x = (ev.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const y = (ev.clientY - (r.top + r.height / 2)) / window.innerHeight;
        const f = Number(el.dataset.tilt || 10);
        el.style.transform = `perspective(1200px) rotateY(${x * f}deg) rotateX(${-y * f}deg)`;
      });
    };
    window.addEventListener("pointermove", mover, { passive: true });

    return () => {
      obs.disconnect();
      mut.disconnect();
      window.removeEventListener("pointermove", mover);
    };
  }, []);
  return null;
}
