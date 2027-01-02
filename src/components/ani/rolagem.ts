import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const registrarLenis = (l: Lenis | null) => void (lenis = l);

/** Rola até uma posição usando a mesma suavização da página. */
export function rolarPara(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.3 });
  else window.scrollTo({ top: y });
}
