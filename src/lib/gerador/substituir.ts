// Troca de alimentos pelo usuário ("não tenho melancia em casa").
// O usuário escolhe o substituto; o código recalcula as gramas da refeição inteira para manter
// as mesmas calorias e macros (valores da TACO). Funciona no navegador (prévia) e no servidor (gravação).

import type { ItemRefeicao, Macros, OpcaoRefeicao } from "@/lib/nutrix/types";
import { CATALOGO, type Categoria, type ItemCatalogo } from "./catalogo";

/** Opção de refeição como fica salva no plano: guarda os itens originais para poder desfazer. */
export interface OpcaoSalva extends OpcaoRefeicao {
  originalItens?: ItemRefeicao[];
}

type Alvo = Pick<Macros, "kcal" | "proteinaG" | "carboidratoG" | "gorduraG">;
const CHAVES = ["kcal", "proteinaG", "carboidratoG", "gorduraG"] as const;

const CATS_PRINCIPAIS: Categoria[] = ["proteina", "carboidrato", "leguminosa", "vegetal", "gordura"];

/** Almoço e jantar usam os grupos de prato principal; as outras refeições, os de café e lanche. */
export function ehRefeicaoPrincipal(nomeRefeicao: string): boolean {
  return /almo|jant/i.test(nomeRefeicao);
}

/** Item do catálogo para um alimento, no grupo que faz sentido para a refeição (ovo e tofu aparecem em dois). */
export function itemNaRefeicao(id: string, nomeRefeicao: string): ItemCatalogo | undefined {
  const principal = ehRefeicaoPrincipal(nomeRefeicao);
  const doId = CATALOGO.filter((i) => i.alimento.id === id);
  return doId.find((i) => CATS_PRINCIPAIS.includes(i.categoria) === principal) ?? doId[0];
}

export function macrosDe(id: string, gramas: number): Macros {
  const a = CATALOGO.find((i) => i.alimento.id === id)?.alimento.por100g;
  const f = gramas / 100;
  return a
    ? { kcal: a.kcal * f, proteinaG: a.proteinaG * f, carboidratoG: a.carboidratoG * f, gorduraG: a.gorduraG * f, fibraG: a.fibraG * f }
    : { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0, fibraG: 0 };
}

export function totalItens(itens: ItemRefeicao[]): Macros {
  const t = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0, fibraG: 0 };
  for (const it of itens) {
    const m = macrosDe(it.alimentoId, it.gramas);
    t.kcal += m.kcal;
    t.proteinaG += m.proteinaG;
    t.carboidratoG += m.carboidratoG;
    t.gorduraG += m.gorduraG;
    t.fibraG += m.fibraG;
  }
  return t;
}

export function arredondar(m: Macros): Macros {
  return {
    kcal: Math.round(m.kcal),
    proteinaG: Math.round(m.proteinaG),
    carboidratoG: Math.round(m.carboidratoG),
    gorduraG: Math.round(m.gorduraG),
    fibraG: Math.round(m.fibraG),
  };
}

/** Fração das calorias que vem de proteína, carboidrato e gordura (para achar alimentos parecidos). */
function perfil(i: ItemCatalogo): [number, number, number] {
  const p = i.alimento.por100g;
  const tot = p.proteinaG * 4 + p.carboidratoG * 4 + p.gorduraG * 9 || 1;
  return [(p.proteinaG * 4) / tot, (p.carboidratoG * 4) / tot, (p.gorduraG * 9) / tot];
}

/**
 * Alimentos que podem substituir `id` nesta refeição: mesmo grupo, permitidos para o usuário,
 * que ainda não estão na refeição. Os mais parecidos em nutrientes vêm primeiro.
 */
export function substitutosPara(
  id: string,
  nomeRefeicao: string,
  idsNaRefeicao: string[],
  permitidos: Set<string>,
): ItemCatalogo[] {
  const atual = itemNaRefeicao(id, nomeRefeicao);
  if (!atual) return [];
  const pa = perfil(atual);
  const vistos = new Set<string>();
  return CATALOGO.filter((i) => {
    if (i.categoria !== atual.categoria) return false;
    const aid = i.alimento.id;
    if (aid === id || idsNaRefeicao.includes(aid) || !permitidos.has(aid) || vistos.has(aid)) return false;
    vistos.add(aid);
    return true;
  }).sort((a, b) => {
    const d = (x: ItemCatalogo) => perfil(x).reduce((s, v, k) => s + (v - pa[k]!) ** 2, 0);
    return d(a) - d(b) || a.nome.localeCompare(b.nome, "pt-BR");
  });
}

const passoDe = (i: ItemCatalogo) => (i.max <= 40 ? 1 : 5);

/**
 * Troca o item `indice` por `novoId` e recalcula as gramas da refeição para manter os totais.
 * O substituto absorve a maior parte do ajuste; os outros itens mudam pouco (no máximo -40% / +50%).
 * Verduras e legumes têm porção fixa.
 */
export function trocarItem(itens: ItemRefeicao[], indice: number, novoId: string, nomeRefeicao: string): ItemRefeicao[] {
  const alvo: Alvo = totalItens(itens);
  const antigo = itens[indice]!;
  const catAntigo = itemNaRefeicao(antigo.alimentoId, nomeRefeicao);
  const catNovo = itemNaRefeicao(novoId, nomeRefeicao);
  if (!catNovo) throw new Error(`Alimento fora do catálogo: ${novoId}`);

  // Planos com muitas calorias usam porções acima do limite padrão (o gerador escala os limites).
  const escala = Math.max(
    1,
    ...itens.map((it) => {
      const c = itemNaRefeicao(it.alimentoId, nomeRefeicao);
      return c && c.categoria !== "gordura" && c.categoria !== "vegetal" ? it.gramas / c.max : 1;
    }),
  );
  const maxNovo = catNovo.categoria === "gordura" ? catNovo.max : Math.round(catNovo.max * escala);

  // Ponto de partida: mesmas calorias do item trocado.
  const kcalAntigo = macrosDe(antigo.alimentoId, antigo.gramas).kcal;
  const inicial =
    catNovo.categoria === "vegetal"
      ? catNovo.gramasBase
      : Math.min(maxNovo, Math.max(catNovo.min, (kcalAntigo / Math.max(catNovo.alimento.por100g.kcal, 1)) * 100));

  interface Var {
    id: string;
    g: number;
    ini: number;
    min: number;
    max: number;
    fixo: boolean;
    reg: number;
    p100: Macros;
    passo: number;
  }
  const vars: Var[] = itens.map((it, k) => {
    const c = k === indice ? catNovo : itemNaRefeicao(it.alimentoId, nomeRefeicao) ?? catAntigo!;
    const id = k === indice ? novoId : it.alimentoId;
    const g = k === indice ? inicial : it.gramas;
    const novo = k === indice;
    return {
      id,
      g,
      ini: g,
      min: novo ? c.min : Math.min(it.gramas, Math.max(c.min, it.gramas * 0.6)),
      max: novo ? maxNovo : it.gramas * 1.5,
      fixo: c.categoria === "vegetal",
      reg: novo ? 0.0004 : 0.004,
      p100: c.alimento.por100g,
      passo: passoDe(c),
    };
  });

  // Mínimos quadrados com limites (descida coordenada exata): totais da refeição + leve apego às porções.
  const PESO: Record<(typeof CHAVES)[number], number> = { kcal: (1 / 8) ** 2, proteinaG: (1 / 3) ** 2, carboidratoG: (1 / 5) ** 2, gorduraG: (1 / 2.5) ** 2 };
  const soma = (k: (typeof CHAVES)[number]) => vars.reduce((s, v) => s + (v.p100[k] / 100) * v.g, 0);
  const somas = Object.fromEntries(CHAVES.map((k) => [k, soma(k)])) as Record<(typeof CHAVES)[number], number>;
  for (let sweep = 0; sweep < 300; sweep++) {
    let mudou = 0;
    for (const v of vars) {
      if (v.fixo) continue;
      let num = v.reg * v.ini;
      let den = v.reg;
      for (const k of CHAVES) {
        const c = v.p100[k] / 100;
        if (!c) continue;
        num += PESO[k] * c * (alvo[k] - (somas[k] - c * v.g));
        den += PESO[k] * c * c;
      }
      const novo = Math.min(v.max, Math.max(v.min, num / den));
      const delta = novo - v.g;
      if (Math.abs(delta) < 1e-6) continue;
      for (const k of CHAVES) somas[k] += (v.p100[k] / 100) * delta;
      v.g = novo;
      mudou = Math.max(mudou, Math.abs(delta));
    }
    if (mudou < 0.01) break;
  }

  // Prioridade às calorias: o que sobrar de diferença vai para o substituto e, se ele bater no limite, para os outros.
  const ordem = [vars[indice]!, ...vars.filter((_, k) => k !== indice)];
  for (const v of ordem) {
    if (v.fixo || !v.p100.kcal) continue;
    const falta = alvo.kcal - vars.reduce((s, x) => s + (x.p100.kcal / 100) * x.g, 0);
    if (Math.abs(falta) < alvo.kcal * 0.01) break;
    v.g = Math.min(v.max, Math.max(v.min, v.g + (falta / v.p100.kcal) * 100));
  }

  return vars.map((v) => ({
    alimentoId: v.id,
    gramas: Math.max(v.passo, Math.round(v.g / v.passo) * v.passo),
  }));
}

/** Aplica a troca numa opção já salva, guardando os itens originais (para "desfazer"). */
export function trocarNaOpcao(op: OpcaoSalva, indice: number, novoId: string, nomeRefeicao: string): OpcaoSalva {
  const itens = trocarItem(op.itens, indice, novoId, nomeRefeicao);
  return {
    ...op,
    itens,
    declarado: arredondar(totalItens(itens)),
    originalItens: op.originalItens ?? op.itens,
  };
}

export function desfazerNaOpcao(op: OpcaoSalva): OpcaoSalva {
  if (!op.originalItens) return op;
  const { originalItens, ...resto } = op;
  return { ...resto, itens: originalItens, declarado: arredondar(totalItens(originalItens)) };
}

export interface DiaSalvo {
  dia: number;
  refeicoes: { nome: string; horario?: string; livre?: boolean; opcoes: OpcaoSalva[] }[];
}

export interface PedidoTroca {
  dia: number;
  refeicao: number;
  opcao: number;
  item: number;
  novoId: string;
  /** true = troca o mesmo alimento em todas as refeições do mesmo tipo da semana. */
  semana: boolean;
}

/**
 * Aplica a troca no plano (sem alterar o original). Devolve o plano novo e quantas opções mudaram.
 * Quem chama confere se `novoId` é permitido para o usuário.
 */
export function aplicarTroca(dias: DiaSalvo[], p: PedidoTroca): { dias: DiaSalvo[]; trocas: number } {
  const d0 = dias.find((d) => d.dia === p.dia);
  const r0 = d0?.refeicoes[p.refeicao];
  const it0 = r0?.opcoes[p.opcao]?.itens[p.item];
  if (!d0 || !r0 || r0.livre || !it0) return { dias, trocas: 0 };
  const antigoId = it0.alimentoId;
  const principal = ehRefeicaoPrincipal(r0.nome);
  const catAntiga = itemNaRefeicao(antigoId, r0.nome)?.categoria;
  let trocas = 0;

  const novos = dias.map((d) => ({
    ...d,
    refeicoes: d.refeicoes.map((r, ri) => {
      if (r.livre) return r;
      const alvoDireto = d.dia === p.dia && ri === p.refeicao;
      if (!alvoDireto && (!p.semana || ehRefeicaoPrincipal(r.nome) !== principal)) return r;
      return {
        ...r,
        opcoes: r.opcoes.map((op, oi) => {
          const ids = op.itens.map((x) => x.alimentoId);
          let k = -1;
          if (alvoDireto && oi === p.opcao) k = p.item;
          else if (p.semana) k = ids.indexOf(antigoId);
          if (k < 0 || ids.includes(p.novoId)) return op;
          if (itemNaRefeicao(antigoId, r.nome)?.categoria !== catAntiga) return op;
          trocas++;
          return trocarNaOpcao(op, k, p.novoId, r.nome);
        }),
      };
    }),
  }));
  return { dias: novos, trocas };
}

/** Desfaz as trocas de uma opção de refeição. */
export function aplicarDesfazer(dias: DiaSalvo[], dia: number, refeicao: number, opcao: number): DiaSalvo[] {
  return dias.map((d) =>
    d.dia !== dia
      ? d
      : {
          ...d,
          refeicoes: d.refeicoes.map((r, ri) =>
            ri !== refeicao ? r : { ...r, opcoes: r.opcoes.map((op, oi) => (oi === opcao ? desfazerNaOpcao(op) : op)) },
          ),
        },
  );
}
