// Ajuste automático de quantidades: aproxima uma opção de refeição de uma meta de macros
// mexendo só nas gramas (sem trocar alimentos), dentro de limites razoáveis.

import type { Macros, OpcaoRefeicao } from "./types";
import { type BaseAlimentos, totalOpcao } from "./validacao";

export interface OpcoesAjuste {
  /** Cada item pode variar entre fatorMin e fatorMax da quantidade original. */
  fatorMin?: number;
  fatorMax?: number;
  /** Arredondamento final das gramas. */
  passoG?: number;
  iteracoes?: number;
}

type Alvo = Pick<Macros, "kcal" | "proteinaG" | "carboidratoG" | "gorduraG">;

// Pesos normalizam kcal (centenas) e macros (dezenas) para o erro ficar comparável.
const PESOS = { kcal: 1 / 50, proteinaG: 1 / 5, carboidratoG: 1 / 8, gorduraG: 1 / 4 } as const;
const CHAVES = ["kcal", "proteinaG", "carboidratoG", "gorduraG"] as const;

function erro(t: Alvo, alvo: Alvo): number {
  return CHAVES.reduce((s, k) => s + ((t[k] - alvo[k]) * PESOS[k]) ** 2, 0);
}

export function ajustarOpcao(
  opcao: OpcaoRefeicao,
  alvo: Alvo,
  base: BaseAlimentos,
  o: OpcoesAjuste = {},
): { opcao: OpcaoRefeicao; total: Macros; erroInicial: number; erroFinal: number } {
  const { fatorMin = 0.5, fatorMax = 2, passoG = 5, iteracoes = 200 } = o;
  const original = opcao.itens.map((i) => i.gramas);
  let g = [...original];
  const montar = (gs: number[]): OpcaoRefeicao => ({
    itens: opcao.itens.map((it, i) => ({ ...it, gramas: gs[i]! })),
  });
  const avaliar = (gs: number[]) => erro(totalOpcao(montar(gs), base), alvo);

  const erroInicial = avaliar(g);

  // Descida por coordenadas com passo decrescente.
  let passo = 20;
  for (let it = 0; it < iteracoes && passo >= 0.5; it++) {
    let melhorou = false;
    for (let i = 0; i < g.length; i++) {
      for (const dir of [1, -1]) {
        const cand = [...g];
        const lo = original[i]! * fatorMin;
        const hi = original[i]! * fatorMax;
        cand[i] = Math.min(hi, Math.max(lo, cand[i]! + dir * passo));
        if (avaliar(cand) < avaliar(g)) {
          g = cand;
          melhorou = true;
        }
      }
    }
    if (!melhorou) passo /= 2;
  }

  // Arredonda para o passo, mantendo dentro dos limites.
  g = g.map((x, i) => {
    const r = Math.max(passoG, Math.round(x / passoG) * passoG);
    return Math.min(original[i]! * fatorMax, Math.max(original[i]! * fatorMin, r));
  });

  const final = montar(g);
  const total = totalOpcao(final, base);
  return { opcao: final, total, erroInicial, erroFinal: erro(total, alvo) };
}
