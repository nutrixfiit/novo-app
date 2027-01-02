// Formas que as partículas assumem. Cada ponto é (x, y, z, tom): tom 0 = prata, 1 = verde.
// Tudo cabe numa esfera de raio ~1 e é gerado com semente fixa.
import type { Forma } from "./estado";

function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;

export function gerarFormas(n: number): Record<Forma, Float32Array> {
  const r = sorteio(42);
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-6)) * Math.cos(TAU * r());
  const nova = (f: (i: number, p: (x: number, y: number, z: number, t: number) => void) => void) => {
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) f(i, (x, y, z, t) => a.set([x, y, z, t], i * 4));
    return a;
  };
  const inclinar = (x: number, y: number, z: number, rx: number, ry: number): [number, number, number] => {
    const y1 = y * Math.cos(rx) - z * Math.sin(rx), z1 = y * Math.sin(rx) + z * Math.cos(rx);
    return [x * Math.cos(ry) + z1 * Math.sin(ry), y1, -x * Math.sin(ry) + z1 * Math.cos(ry)];
  };

  // Núcleo: paralelos finos numa casca, com um miolo denso.
  const esferaDeLinhas = (raio: number, linhas: number, miolo: number) => (_: number, p: (x: number, y: number, z: number, t: number) => void) => {
    if (r() < miolo) {
      const u = r() * 2 - 1, a = r() * TAU, d = raio * 0.42 * Math.cbrt(r()), s = Math.sqrt(1 - u * u);
      return p(d * s * Math.cos(a), d * u, d * s * Math.sin(a), 1);
    }
    const k = Math.floor(Math.pow(r(), 0.9) * linhas);
    const lat = ((k + 0.5) / linhas - 0.5) * Math.PI * 0.98;
    const a = r() * TAU;
    p(raio * Math.cos(lat) * Math.cos(a), raio * Math.sin(lat), raio * Math.cos(lat) * Math.sin(a), k % 5 === 0 ? 0.95 : 0.12);
  };

  // Rede: nós numa esfera, ligados aos vizinhos mais próximos.
  const nos: [number, number, number][] = [];
  for (let i = 0; i < 34; i++) {
    const y = 1 - (2 * (i + 0.5)) / 34, a = i * 2.399963, s = Math.sqrt(1 - y * y), d = 0.72 + r() * 0.3;
    nos.push([s * Math.cos(a) * d, y * d, s * Math.sin(a) * d]);
  }
  nos.push([0, 0, 0]);
  const arestas: [number, number][] = [];
  nos.forEach((a, i) => {
    nos
      .map((b, j) => [j, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])] as const)
      .filter(([j]) => j !== i)
      .sort((u, v) => u[1] - v[1])
      .slice(0, 3)
      .forEach(([j]) => arestas.push([i, j]));
    if (i % 4 === 0 && i < 34) arestas.push([i, 34]);
  });

  return {
    nucleo: nova(esferaDeLinhas(0.8, 30, 0.2)),
    halo: nova((i, p) => {
      if (i % 5 < 2) return esferaDeLinhas(0.72, 24, 0.3)(i, p);
      const a = r() * TAU, faixa = Math.floor(r() * 9), d = 1.9 + faixa * 0.16 + gauss() * 0.012;
      const [x, y, z] = inclinar(d * Math.cos(a), gauss() * 0.01, d * Math.sin(a), 0.34, 0);
      p(x, y, z, faixa === 2 || faixa === 3 ? 1 : 0.12);
    }),
    caos: nova((_, p) => {
      const g = r() < 0.35;
      const c = Math.floor(r() * 7);
      const cx = Math.sin(c * 2.1) * 1.3, cy = Math.cos(c * 3.7) * 0.6, cz = Math.sin(c * 5.3) * 0.5;
      if (g) p(cx + gauss() * 0.16, cy + gauss() * 0.14, cz + gauss() * 0.16, 0.05);
      else p(gauss() * 1.0, gauss() * 0.5, gauss() * 0.7, r() * 0.15);
    }),
    // Prato visto de cima: metade vegetais, um quarto proteína, um quarto carboidrato.
    prato: nova((i, p) => {
      let x: number, y = 0, z: number, t: number;
      const m = i % 10;
      if (m < 2) {
        const a = r() * TAU, d = m === 0 ? 1.0 : 0.84;
        x = d * Math.cos(a); z = d * Math.sin(a); y = m === 0 ? 0.06 : 0; t = 0.1;
      } else {
        const setor = m < 6 ? 0 : m < 8 ? 1 : 2;
        const [a0, a1] = setor === 0 ? [0, Math.PI] : setor === 1 ? [Math.PI, Math.PI * 1.5] : [Math.PI * 1.5, TAU];
        const folga = 0.05, a = a0 + r() * (a1 - a0), d = Math.sqrt(r()) * 0.74;
        const meio = (a0 + a1) / 2;
        x = d * Math.cos(a) + Math.cos(meio) * folga; z = d * Math.sin(a) + Math.sin(meio) * folga;
        const borda = Math.min(1, (0.76 - d) * 5) * Math.min(1, Math.min(a - a0, a1 - a) * d * 7);
        y = Math.max(0, borda) * (setor === 0 ? 0.14 + 0.05 * Math.sin(x * 22) * Math.cos(z * 19) : setor === 1 ? 0.24 : 0.17) * (0.55 + 0.45 * r());
        t = setor === 0 ? 1 : setor === 1 ? 0.55 : 0.05;
      }
      p(...inclinar(x * 1.05, y, z * 1.05, 0.72, 0), t);
    }),
    corpo: nova(esferaDeLinhas(0.8, 30, 0.1)), // trocada quando corpo.bin chega
    rede: nova((_, p) => {
      if (r() < 0.34) {
        const c = Math.floor(r() * nos.length), n0 = nos[c]!, d = (c === 34 ? 0.17 : 0.045) * Math.cbrt(r()), u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u);
        return p(n0[0] + d * s * Math.cos(a), n0[1] + d * u, n0[2] + d * s * Math.sin(a), c % 3 === 1 ? 1 : 0.35);
      }
      const [i, j] = arestas[Math.floor(r() * arestas.length)]!, t = r(), a = nos[i]!, b = nos[j]!, e = 0.004;
      p(a[0] + (b[0] - a[0]) * t + gauss() * e, a[1] + (b[1] - a[1]) * t + gauss() * e, a[2] + (b[2] - a[2]) * t + gauss() * e, j === 34 ? 0.9 : 0.4);
    }),
    // Semana: 7 dias × 4 refeições.
    semana: nova((_, p) => {
      const d = Math.floor(r() * 7), ref = Math.floor(r() * 4);
      const l = 0.245, h = 0.33;
      let u = r() - 0.5, v = r() - 0.5;
      const ativa = (d * 3 + ref * 5) % 7 === 0;
      if (r() < (ativa ? 0.25 : 0.8)) {
        // contorno do cartão
        if (r() < l / (l + h)) v = v < 0 ? -0.5 : 0.5;
        else u = u < 0 ? -0.5 : 0.5;
      }
      const x = (d - 3) * 0.3 + u * l, y = (1.5 - ref) * 0.4 + v * h, z = (ativa ? 0.12 : 0) + gauss() * 0.006;
      p(...inclinar(x, y, z, -0.12, -0.42), ativa ? 1 : 0.15);
    }),
    // Evolução: colunas que crescem com uma linha por cima.
    curva: nova((_, p) => {
      const cols = 13, c = Math.floor(r() * cols), t = c / (cols - 1);
      const altura = (s: number) => 0.18 + 1.25 * (s * s * (3 - 2 * s)) + 0.05 * Math.sin(s * 15);
      let x: number, y: number, z: number, tom: number;
      if (r() < 0.24) {
        const s = r();
        x = (s - 0.5) * 1.9; y = altura(s) + 0.14 + gauss() * 0.006; z = gauss() * 0.006; tom = 1;
      } else {
        const a = r() * TAU, d = 0.05;
        x = (t - 0.5) * 1.9 + d * Math.cos(a); z = d * Math.sin(a);
        y = Math.pow(r(), 0.8) * altura(t); tom = 0.12 + 0.3 * t * (y / 1.4);
      }
      p(...inclinar(x, y - 0.75, z, 0.08, -0.38), tom);
    }),
    // Par: à esquerda uma nuvem viva (IA); à direita círculos exatos (profissional); um fio entre os dois.
    par: nova((_, p) => {
      const k = r();
      if (k < 0.46) {
        const u = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - u * u), d = 0.5 * (0.72 + 0.28 * Math.sin(u * 9 + a * 3)) * (r() < 0.3 ? Math.cbrt(r()) : 1);
        return p(-0.62 + d * s * Math.cos(a), d * u, d * s * Math.sin(a), 0.9);
      }
      if (k < 0.9) {
        const c = Math.floor(r() * 7), a = r() * TAU, d = 0.5 * ((c + 1) / 7);
        return p(0.62 + d * Math.cos(a), d * Math.sin(a), 0.16 * Math.cos((c / 7) * 3), c === 6 ? 0.25 : 0.0);
      }
      const t = r();
      p(-0.6 + 1.2 * t, 0.07 * Math.sin(t * TAU) + gauss() * 0.008, 0.07 * Math.cos(t * TAU), 1 - t);
    }),
    poeira: nova((_, p) => p((r() - 0.5) * 4.4, (r() - 0.5) * 2.6, (r() - 0.7) * 2.2, r() < 0.3 ? 0.9 : 0.1)),
  };
}

/** Duas silhuetas (mulher e homem) a partir de public/landing/corpo.bin: int16, 1/10000 m. */
export function formaDoCorpo(bin: ArrayBuffer, n: number): Float32Array {
  const v = new Int16Array(bin), porCorpo = v.length / 6, r = sorteio(9), a = new Float32Array(n * 4), E = 1.95 / 1.78;
  for (let i = 0; i < n; i++) {
    const c = i % 2, k = (c * porCorpo + (Math.floor(i / 2) % porCorpo)) * 3, j = i >= porCorpo * 2 ? 0.012 : 0.002;
    const x = v[k]! / 1e4, y = v[k + 1]! / 1e4, z = v[k + 2]! / 1e4;
    a[i * 4] = (x * (c ? 1 : 1) + (c ? 0.4 : -0.38)) * E + (r() - 0.5) * j;
    a[i * 4 + 1] = (y - 0.89) * E + (r() - 0.5) * j;
    a[i * 4 + 2] = (z - 0.05 + (c ? -0.12 : 0.05)) * E + (r() - 0.5) * j;
    a[i * 4 + 3] = r() < 0.16 ? 0.9 : 0.12;
  }
  return a;
}
