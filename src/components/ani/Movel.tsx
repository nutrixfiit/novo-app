"use client";

import { domAnimation, LazyMotion, MotionConfig, MotionGlobalConfig } from "framer-motion";

// Com "movimento reduzido", gráficos e barras já aparecem prontos, sem desenhar aos poucos.
if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) MotionGlobalConfig.skipAnimations = true;

/** Framer Motion em versão reduzida (só o necessário) e respeitando "movimento reduzido". */
export function Movel({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 260, damping: 30 }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
