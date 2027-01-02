"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { registrarLenis } from "./rolagem";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Movimento ligado à rolagem, num só lugar:
 * - [data-titulo]: as linhas do título sobem por trás de uma máscara;
 * - [data-sobe]: blocos entram em sequência;
 * - [data-paralaxe="12"]: imagem desliza dentro da moldura (em %);
 * - [data-virada]: passagem do "antes" para o "depois".
 * Com "movimento reduzido" nada disso roda e todo o conteúdo já está visível.
 */
export default function Movimento() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", (contexto) => {
      const lenis = new Lenis({ lerp: 0.11, anchors: true });
      registrarLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const passo = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(passo);
      gsap.ticker.lagSmoothing(0);

      let vivo = true;
      document.fonts.ready.then(() => {
        if (!vivo) return;
        contexto.add(() => {
          gsap.utils.toArray<HTMLElement>("[data-titulo]").forEach((el) => {
            SplitText.create(el, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (s) =>
                gsap.from(s.lines, { yPercent: 108, duration: 1.1, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } }),
            });
          });
        });
      });

      const blocos = gsap.utils.toArray<HTMLElement>("[data-sobe]");
      gsap.set(blocos, { autoAlpha: 0, y: 36 });
      ScrollTrigger.batch(blocos, {
        start: "top 90%",
        once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", clearProps: "transform" }),
      });

      gsap.utils.toArray<HTMLElement>("[data-paralaxe]").forEach((el) => {
        const k = Number(el.dataset.paralaxe);
        gsap.fromTo(el, { yPercent: -k }, { yPercent: k, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });

      const virada = document.querySelector<HTMLElement>("[data-virada]");
      if (virada) {
        const q = gsap.utils.selector(virada);
        gsap
          .timeline({ scrollTrigger: { trigger: virada, start: "top top", end: "bottom bottom", scrub: 0.4 }, defaults: { ease: "none" } })
          .from(q(".antes li"), { opacity: 0, x: -24, stagger: 0.03, duration: 0.08 }, 0)
          .to(q(".antes li"), { opacity: 0.16, filter: "blur(3px)", stagger: 0.05, duration: 0.12 }, 0.36)
          .to(q(".antes h3"), { opacity: 0.3, duration: 0.15 }, 0.42)
          .from(q(".depois h3"), { opacity: 0, duration: 0.1 }, 0.5)
          .from(q(".depois li"), { opacity: 0, x: 24, stagger: 0.05, duration: 0.12 }, 0.54)
          .to({}, { duration: 0.12 });
      }

      return () => {
        vivo = false;
        gsap.ticker.remove(passo);
        registrarLenis(null);
        lenis.destroy();
      };
    });
    return () => mm.revert();
  }, []);
  return null;
}
