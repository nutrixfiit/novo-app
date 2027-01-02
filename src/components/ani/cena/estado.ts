// O "roteiro" da cena 3D. Cada seção da página declara quadros-chave com data-cena,
// e a cena interpola entre eles conforme a rolagem. A posição na página é a única
// fonte de verdade: rolar para trás, pular por âncora ou recarregar no meio dá sempre o mesmo quadro.

export type Forma = "nucleo" | "caos" | "prato" | "corpo" | "rede" | "semana" | "curva" | "par" | "poeira" | "halo";

export interface Quadro {
  forma: Forma;
  /** Centro do objeto, em fração da tela (0,0 = meio; 0.5 = borda). */
  x: number;
  y: number;
  /** Diâmetro aproximado do objeto, em fração da altura visível. */
  esc: number;
  pontos: number;
  vidro: number;
  /** 1 = anéis no lugar; 0 = abriram e saíram de quadro. */
  aneis: number;
  /** Anel de leitura que percorre o corpo. */
  leitura: number;
  /** Elos entrelaçados (IA + profissional). */
  elos: number;
  fone: number;
  foneGiro: number;
  /** Tela mostrada no celular (0 a 3, com transição nos valores quebrados). */
  tela: number;
  luz: number;
}

const BASE: Quadro = { forma: "poeira", x: 0, y: 0, esc: 0.8, pontos: 0, vidro: 0, aneis: 0, leitura: 0, elos: 0, fone: 0, foneGiro: 0, tela: 0, luz: 0.25 };
const q = (p: Partial<Quadro>): Quadro => ({ ...BASE, ...p });

/** Quadros por seção: fração da rolagem dentro da seção → quadro. `c` ajusta o quadro para celular. */
export const ROTEIRO: Record<string, { em: number; pc: Quadro; cel: Quadro }[]> = {
  abertura: [
    { em: 0, pc: q({ forma: "nucleo", x: 0.245, y: 0.02, esc: 0.5, pontos: 1, vidro: 1, aneis: 1, luz: 1 }), cel: q({ forma: "nucleo", x: 0, y: 0.25, esc: 0.235, pontos: 1, vidro: 1, aneis: 1, luz: 1 }) },
    { em: 1, pc: q({ forma: "nucleo", x: 0.1, y: 0.0, esc: 0.7, pontos: 0.8, vidro: 0.4, aneis: 0, luz: 0.6 }), cel: q({ forma: "nucleo", x: 0, y: 0.1, esc: 0.4, pontos: 0.8, vidro: 0.4, aneis: 0, luz: 0.6 }) },
  ],
  unico: [
    { em: 0.0, pc: q({ forma: "caos", y: -0.1, esc: 0.55, pontos: 0.9, luz: 0.15 }), cel: q({ forma: "caos", y: 0.015, esc: 0.2, pontos: 0.75, luz: 0.15 }) },
    { em: 0.36, pc: q({ forma: "caos", y: -0.1, esc: 0.55, pontos: 0.9, luz: 0.15 }), cel: q({ forma: "caos", y: 0.015, esc: 0.2, pontos: 0.75, luz: 0.15 }) },
    { em: 0.72, pc: q({ forma: "prato", y: -0.12, esc: 0.5, pontos: 1, luz: 0.8 }), cel: q({ forma: "prato", y: 0.025, esc: 0.21, pontos: 1, luz: 0.8 }) },
    { em: 1, pc: q({ forma: "prato", y: -0.12, esc: 0.5, pontos: 1, luz: 0.8 }), cel: q({ forma: "prato", y: 0.025, esc: 0.21, pontos: 1, luz: 0.8 }) },
  ],
  jornada: [
    { em: 0.02, pc: q({ forma: "corpo", x: 0.22, y: -0.01, esc: 0.68, pontos: 1, leitura: 1, luz: 0.5 }), cel: q({ forma: "corpo", y: 0.265, esc: 0.27, pontos: 1, leitura: 1, luz: 0.5 }) },
    { em: 0.18, pc: q({ forma: "corpo", x: 0.22, y: -0.01, esc: 0.68, pontos: 1, leitura: 1, luz: 0.5 }), cel: q({ forma: "corpo", y: 0.265, esc: 0.27, pontos: 1, leitura: 1, luz: 0.5 }) },
    { em: 0.32, pc: q({ forma: "rede", x: 0.22, y: 0, esc: 0.6, pontos: 1, luz: 0.8 }), cel: q({ forma: "rede", y: 0.3, esc: 0.21, pontos: 1, luz: 0.8 }) },
    { em: 0.43, pc: q({ forma: "rede", x: 0.22, y: 0, esc: 0.6, pontos: 1, luz: 0.8 }), cel: q({ forma: "rede", y: 0.3, esc: 0.21, pontos: 1, luz: 0.8 }) },
    { em: 0.57, pc: q({ forma: "semana", x: 0.22, y: 0, esc: 0.58, pontos: 1, luz: 0.5 }), cel: q({ forma: "semana", y: 0.265, esc: 0.25, pontos: 1, luz: 0.5 }) },
    { em: 0.68, pc: q({ forma: "semana", x: 0.22, y: 0, esc: 0.58, pontos: 1, luz: 0.5 }), cel: q({ forma: "semana", y: 0.265, esc: 0.25, pontos: 1, luz: 0.5 }) },
    { em: 0.82, pc: q({ forma: "curva", x: 0.22, y: -0.02, esc: 0.58, pontos: 1, luz: 0.8 }), cel: q({ forma: "curva", y: 0.2, esc: 0.3, pontos: 1, luz: 0.8 }) },
    { em: 0.98, pc: q({ forma: "curva", x: 0.22, y: -0.02, esc: 0.58, pontos: 1, luz: 0.8 }), cel: q({ forma: "curva", y: 0.2, esc: 0.3, pontos: 1, luz: 0.8 }) },
  ],
  pilares: [
    { em: 0.08, pc: q({ forma: "par", y: -0.05, esc: 0.42, pontos: 0.9, elos: 1, luz: 0.9 }), cel: q({ forma: "par", y: 0.0, esc: 0.26, pontos: 1, elos: 1, luz: 0.9 }) },
    { em: 0.92, pc: q({ forma: "par", y: -0.05, esc: 0.42, pontos: 0.9, elos: 1, luz: 0.9 }), cel: q({ forma: "par", y: 0.0, esc: 0.26, pontos: 1, elos: 1, luz: 0.9 }) },
  ],
  experiencia: [
    { em: 0.0, pc: q({ x: 0.2, y: -0.035, esc: 0.66, pontos: 0.07, fone: 1, foneGiro: -0.5, tela: 0, luz: 0.5 }), cel: q({ y: 0.145, esc: 0.5, pontos: 0.07, fone: 1, foneGiro: -0.4, tela: 0, luz: 0.5 }) },
    { em: 0.19, pc: q({ x: 0.2, y: -0.035, esc: 0.70, pontos: 0.07, fone: 1, foneGiro: -0.38, tela: 0, luz: 0.5 }), cel: q({ y: 0.145, esc: 0.51, pontos: 0.07, fone: 1, foneGiro: -0.25, tela: 0, luz: 0.5 }) },
    { em: 0.31, pc: q({ x: 0.2, y: -0.035, esc: 0.75, pontos: 0.07, fone: 1, foneGiro: 0.3, tela: 1, luz: 0.7 }), cel: q({ y: 0.145, esc: 0.52, pontos: 0.07, fone: 1, foneGiro: 0.25, tela: 1, luz: 0.7 }) },
    { em: 0.44, pc: q({ x: 0.2, y: -0.035, esc: 0.76, pontos: 0.07, fone: 1, foneGiro: 0.2, tela: 1, luz: 0.7 }), cel: q({ y: 0.145, esc: 0.52, pontos: 0.07, fone: 1, foneGiro: 0.15, tela: 1, luz: 0.7 }) },
    { em: 0.56, pc: q({ x: 0.2, y: -0.035, esc: 0.75, pontos: 0.07, fone: 1, foneGiro: -0.3, tela: 2, luz: 0.5 }), cel: q({ y: 0.145, esc: 0.52, pontos: 0.07, fone: 1, foneGiro: -0.25, tela: 2, luz: 0.5 }) },
    { em: 0.69, pc: q({ x: 0.2, y: -0.035, esc: 0.76, pontos: 0.07, fone: 1, foneGiro: -0.2, tela: 2, luz: 0.5 }), cel: q({ y: 0.145, esc: 0.52, pontos: 0.07, fone: 1, foneGiro: -0.15, tela: 2, luz: 0.5 }) },
    { em: 0.81, pc: q({ x: 0.2, y: -0.035, esc: 0.75, pontos: 0.07, fone: 1, foneGiro: 0.3, tela: 3, luz: 0.8 }), cel: q({ y: 0.145, esc: 0.52, pontos: 0.07, fone: 1, foneGiro: 0.25, tela: 3, luz: 0.8 }) },
    { em: 1, pc: q({ x: 0.2, y: -0.035, esc: 0.75, pontos: 0.07, fone: 1, foneGiro: 0.15, tela: 3, luz: 0.8 }), cel: q({ y: 0.145, esc: 0.52, pontos: 0.07, fone: 1, foneGiro: 0.1, tela: 3, luz: 0.8 }) },
  ],
  plano: [{ em: 0.1, pc: q({ esc: 1.1, luz: 0.2 }), cel: q({ esc: 0.8, luz: 0.2 }) }],
  planos: [{ em: 0.5, pc: q({ forma: "halo", esc: 0.6, pontos: 0, luz: 0.35 }), cel: q({ forma: "halo", esc: 0.5, pontos: 0, luz: 0.3 }) }],
  final: [
    { em: 0, pc: q({ forma: "halo", y: -0.5, esc: 0.5, pontos: 0.3, vidro: 0, aneis: 0, luz: 0.5 }), cel: q({ forma: "halo", y: -0.3, esc: 0.3, pontos: 0.3, luz: 0.5 }) },
    { em: 1, pc: q({ forma: "halo", y: 0.215, esc: 0.36, pontos: 1, vidro: 1, aneis: 1, luz: 1 }), cel: q({ forma: "halo", y: 0.24, esc: 0.24, pontos: 1, vidro: 1, aneis: 1, luz: 1 }) },
  ],
};

interface Marca {
  y: number;
  quadro: Quadro;
}

export interface Amostra {
  de: Forma;
  para: Forma;
  mistura: number;
  v: Omit<Quadro, "forma">;
}

const suave = (t: number) => t * t * (3 - 2 * t);

export class Roteiro {
  private marcas: Marca[] = [];

  /** Relê a posição das seções. Chamar ao carregar, ao redimensionar e quando a altura da página muda. */
  medir(celular: boolean) {
    const vh = window.innerHeight;
    const marcas: Marca[] = [];
    document.querySelectorAll<HTMLElement>("[data-cena]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const topo = r.top + window.scrollY;
      const curso = r.height - vh;
      for (const k of ROTEIRO[el.dataset.cena!] ?? []) {
        // Abertura: começa exata no topo. Seção mais alta que a tela: fração do trecho preso. Menor: centralizada.
        const y = topo < 1 ? k.em * vh * 0.9 : curso > vh * 0.25 ? topo + curso * k.em : topo + curso / 2 + (k.em - 0.5) * vh * 0.9;
        marcas.push({ y, quadro: celular ? k.cel : k.pc });
      }
    });
    this.marcas = marcas.sort((a, b) => a.y - b.y);
  }

  em(y: number, direto = false): Amostra | null {
    const m = this.marcas;
    if (!m.length) return null;
    let i = 0;
    while (i < m.length - 1 && m[i + 1]!.y <= y) i++;
    const a = m[i]!;
    const b = m[Math.min(i + 1, m.length - 1)]!;
    let t = b === a || b.y === a.y ? 0 : Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
    t = direto ? Math.round(t) : suave(t);
    const v = {} as Record<string, number>;
    for (const k of Object.keys(a.quadro) as (keyof Quadro)[]) {
      if (k === "forma") continue;
      v[k] = (a.quadro[k] as number) + ((b.quadro[k] as number) - (a.quadro[k] as number)) * t;
    }
    return { de: a.quadro.forma, para: b.quadro.forma, mistura: a.quadro.forma === b.quadro.forma ? 0 : t, v: v as unknown as Omit<Quadro, "forma"> };
  }
}
