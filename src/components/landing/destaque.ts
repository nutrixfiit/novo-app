/** Cor de destaque da página (--destaque em landing.css) no formato do WebGL, para trocar num lugar só. */
export function corDestaque(el: Element): [number, number, number] {
  const m = getComputedStyle(el).getPropertyValue("--destaque").trim().match(/^#([0-9a-f]{6})$/i);
  const n = parseInt(m?.[1] ?? "ff6b1a", 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
