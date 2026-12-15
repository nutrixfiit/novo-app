// Gerador de planos da NutriX.
// Quem escolhe os alimentos: a IA (quando configurada) ou o modelo de rodízio abaixo.
// Quem faz as contas: sempre o código (ajuste das gramas para bater as metas).

import type { DiaPlano, DiaSemana, Macros, MetasNutricionais, PerfilRestricoes, PlanoAlimentar, Refeicao } from "@/lib/nutrix/types";
import { normalizar, preencherTotais, validarPlano, type ResultadoValidacao } from "@/lib/nutrix/validacao";
import { CATALOGO, WHEY_ID, baseDoCatalogo, type Categoria, type ItemCatalogo } from "./catalogo";

export type TipoRefeicao = "cafe" | "lanche_manha" | "almoco" | "lanche_tarde" | "jantar" | "ceia";

export const NOMES_REFEICAO: Record<TipoRefeicao, string> = {
  cafe: "Café da manhã",
  lanche_manha: "Lanche da manhã",
  almoco: "Almoço",
  lanche_tarde: "Lanche da tarde",
  jantar: "Jantar",
  ceia: "Ceia",
};

/** Divisão das calorias do dia entre as refeições, conforme o número de refeições. */
export const ESTRUTURA: Record<number, [TipoRefeicao, number][]> = {
  3: [["cafe", 0.25], ["almoco", 0.4], ["jantar", 0.35]],
  4: [["cafe", 0.22], ["almoco", 0.35], ["lanche_tarde", 0.15], ["jantar", 0.28]],
  5: [["cafe", 0.2], ["lanche_manha", 0.1], ["almoco", 0.3], ["lanche_tarde", 0.15], ["jantar", 0.25]],
  6: [["cafe", 0.2], ["lanche_manha", 0.1], ["almoco", 0.28], ["lanche_tarde", 0.14], ["jantar", 0.22], ["ceia", 0.06]],
};

/** Peso relativo de cada refeição em calorias e macros (normalizado pelas refeições presentes). */
const PERFIL: Record<TipoRefeicao, Alvo> = {
  cafe: { kcal: 0.22, proteinaG: 0.17, carboidratoG: 0.25, gorduraG: 0.22 },
  lanche_manha: { kcal: 0.09, proteinaG: 0.04, carboidratoG: 0.1, gorduraG: 0.14 },
  almoco: { kcal: 0.3, proteinaG: 0.35, carboidratoG: 0.27, gorduraG: 0.28 },
  lanche_tarde: { kcal: 0.14, proteinaG: 0.12, carboidratoG: 0.16, gorduraG: 0.12 },
  jantar: { kcal: 0.25, proteinaG: 0.32, carboidratoG: 0.22, gorduraG: 0.24 },
  ceia: { kcal: 0.06, proteinaG: 0.08, carboidratoG: 0.03, gorduraG: 0.07 },
};

/** Componentes de cada tipo de refeição (o que o rodízio monta). */
const COMPONENTES: Record<TipoRefeicao, Categoria[]> = {
  cafe: ["pao", "proteina_leve", "fruta"],
  lanche_manha: ["fruta", "oleaginosa"],
  almoco: ["carboidrato", "leguminosa", "proteina", "vegetal", "vegetal", "gordura"],
  lanche_tarde: ["pao", "proteina_leve", "fruta"],
  jantar: ["carboidrato", "leguminosa", "proteina", "vegetal", "vegetal", "gordura"],
  ceia: ["proteina_leve"],
};

/** Qual refeição vira livre, a partir da resposta do questionário. */
const TIPO_LIVRE: Record<string, TipoRefeicao[]> = {
  cafe: ["cafe"],
  almoco: ["almoco"],
  lanche: ["lanche_tarde", "lanche_manha", "ceia"],
  jantar: ["jantar"],
};

export interface Preferencias {
  proteinas: string[];
  carboidratos: string[];
  frutas: string[];
  vegetais: string[];
}

/** Escolhas de alimentos por tipo de refeição: várias combinações (ids), usadas em rodízio. */
export type Escolhas = Partial<Record<TipoRefeicao, string[][]>>;

export interface EntradaGerador {
  metas: Pick<MetasNutricionais, "kcal" | "proteinaG" | "carboidratoG" | "gorduraG">;
  restricoes: PerfilRestricoes;
  refeicoesPorDia: number;
  preferencias: Preferencias;
  refeicaoLivreQual?: string | null;
  escolhas?: Escolhas | null;
}

export interface ResultadoGerador {
  plano: PlanoAlimentar;
  validacao: ResultadoValidacao;
  origem: "ia" | "modelo";
}

// ---------------------------------------------------------------------------
// Filtro de alimentos permitidos

function permitido(i: ItemCatalogo, r: PerfilRestricoes): boolean {
  if (i.alimento.id === WHEY_ID) return r.usaEGostaDeWhey;
  if (i.alimento.tags.some((t) => r.tagsProibidas.includes(t))) return false;
  const nomes = [normalizar(i.alimento.nome), normalizar(i.nome)];
  for (const rej of r.alimentosRejeitados) {
    const n = normalizar(rej);
    if (n && nomes.some((x) => x.includes(n))) return false;
  }
  return true;
}

export function alimentosPermitidos(r: PerfilRestricoes): ItemCatalogo[] {
  return CATALOGO.filter((i) => permitido(i, r));
}

/** Itens permitidos de uma categoria, com os preferidos primeiro (ou só eles, se houver variedade). */
function candidatos(cat: Categoria, permitidos: ItemCatalogo[], pref: Preferencias): ItemCatalogo[] {
  const todos = permitidos.filter((i) => i.categoria === cat && i.alimento.id !== WHEY_ID);
  const rotulos = [...pref.proteinas, ...pref.carboidratos, ...pref.frutas, ...pref.vegetais];
  const preferidos = todos.filter((i) => i.preferencias.some((p) => rotulos.includes(p)));
  if (preferidos.length >= 2) return preferidos;
  return [...preferidos, ...todos.filter((i) => !preferidos.includes(i))];
}

// ---------------------------------------------------------------------------
// Escolhas pelo modelo de rodízio (sem IA)

export function escolhasPorRodizio(e: EntradaGerador): Escolhas {
  const permitidos = alimentosPermitidos(e.restricoes);
  const tipos = (ESTRUTURA[e.refeicoesPorDia] ?? ESTRUTURA[5]!).map(([t]) => t);
  const escolhas: Escolhas = {};
  tipos.forEach((tipo, t) => {
    const combos: string[][] = [];
    for (let k = 0; k < 7; k++) {
      const ids: string[] = [];
      const usadosPorCat = new Map<Categoria, number>();
      for (const cat of COMPONENTES[tipo]) {
        const lista = candidatos(cat, permitidos, e.preferencias);
        if (!lista.length) continue;
        const n = usadosPorCat.get(cat) ?? 0;
        usadosPorCat.set(cat, n + 1);
        // Passos diferentes por categoria para variar as combinações ao longo da semana.
        const passo = cat === "vegetal" ? 2 : 1;
        let idx = (k * passo + n + t) % lista.length;
        let tentativas = 0;
        while (ids.includes(lista[idx]!.alimento.id) && tentativas++ < lista.length) idx = (idx + 1) % lista.length;
        if (!ids.includes(lista[idx]!.alimento.id)) ids.push(lista[idx]!.alimento.id);
      }
      // Sem leguminosa quando a proteína do prato já é a lentilha/feijão.
      combos.push(ids);
    }
    escolhas[tipo] = combos;
  });
  return escolhas;
}

// ---------------------------------------------------------------------------
// Ajuste matemático das gramas

type Alvo = Pick<Macros, "kcal" | "proteinaG" | "carboidratoG" | "gorduraG">;
const CHAVES = ["kcal", "proteinaG", "carboidratoG", "gorduraG"] as const;
type Pesos = Record<(typeof CHAVES)[number], number>;
const PESO_DIA: Pesos = { kcal: 1 / 15, proteinaG: 1 / 3, carboidratoG: 1 / 5, gorduraG: 1 / 2 };
/** Opção A: cada refeição perto da sua fatia de calorias; macros por refeição pesam pouco. */
const PESO_REF_A: Pesos = { kcal: 1 / 25, proteinaG: 1 / 12, carboidratoG: 1 / 20, gorduraG: 1 / 10 };
/** Opção B: copia os totais da opção A refeição a refeição (equivalência). */
const PESO_REF_B: Pesos = { kcal: 1 / 8, proteinaG: 1 / 2, carboidratoG: 1 / 3, gorduraG: 1 / 1.5 };


function itemCat(id: string): ItemCatalogo | undefined {
  return CATALOGO.find((i) => i.alimento.id === id);
}

interface Var {
  ref: number;
  id: string;
  g: number;
  min: number;
  max: number;
  fixo: boolean;
  p100: Macros;
}

/**
 * Ajusta as gramas de uma sequência de refeições (um dia, opção A ou B).
 * Mínimos quadrados com limites, resolvido por descida coordenada exata (o erro é quadrático nas gramas):
 * meta do dia + alvo de cada refeição + leve preferência pela porção-base.
 */
function ajustarDia(refeicoes: { ids: string[]; alvo: Alvo }[], metaDia: Alvo, PESO_REF: Pesos, escala = 1): number[][] {
  const vars: Var[] = [];
  refeicoes.forEach((r, ref) =>
    r.ids.forEach((id) => {
      const i = itemCat(id)!;
      vars.push({ ref, id, g: i.gramasBase, min: i.min, max: i.categoria === "gordura" ? i.max : Math.round(i.max * escala), fixo: i.categoria === "vegetal", p100: i.alimento.por100g });
    }),
  );
  // Termos: [peso, alvo, coeficientes por variável]
  type Termo = { w: number; alvo: number; coef: number[]; soma: number };
  const termos: Termo[] = [];
  const coefDe = (k: (typeof CHAVES)[number], filtro: (v: Var) => boolean) => vars.map((v) => (filtro(v) ? v.p100[k] / 100 : 0));
  for (const k of CHAVES) termos.push({ w: PESO_DIA[k] ** 2, alvo: metaDia[k], coef: coefDe(k, () => true), soma: 0 });
  refeicoes.forEach((r, ref) => {
    for (const k of CHAVES) termos.push({ w: PESO_REF[k] ** 2, alvo: r.alvo[k], coef: coefDe(k, (v) => v.ref === ref), soma: 0 });
  });
  const REG = 0.002; // puxa levemente para a porção-base
  for (const t of termos) t.soma = t.coef.reduce((s, c, j) => s + c * vars[j]!.g, 0);

  for (let sweep = 0; sweep < 400; sweep++) {
    let mudou = 0;
    vars.forEach((v, j) => {
      if (v.fixo) return;
      const base = itemCat(v.id)!.gramasBase;
      let num = REG * base;
      let den = REG;
      for (const t of termos) {
        const c = t.coef[j]!;
        if (!c) continue;
        const resto = t.soma - c * v.g;
        num += t.w * c * (t.alvo - resto);
        den += t.w * c * c;
      }
      const novo = Math.min(v.max, Math.max(v.min, num / den));
      const delta = novo - v.g;
      if (Math.abs(delta) < 1e-6) return;
      for (const t of termos) t.soma += t.coef[j]! * delta;
      v.g = novo;
      mudou = Math.max(mudou, Math.abs(delta));
    });
    if (mudou < 0.01) break;
  }
  // Arredonda: 5 g para porções maiores, 1 g para azeite, oleaginosas e whey.
  return refeicoes.map((_, r) =>
    vars
      .filter((v) => v.ref === r)
      .map((v) => {
        const passoG = itemCat(v.id)!.max <= 40 ? 1 : 5;
        return Math.min(v.max, Math.max(v.min, Math.round(v.g / passoG) * passoG));
      }),
  );
}

// ---------------------------------------------------------------------------
// Montagem do plano

/** Garante que cada combinação só use alimentos permitidos e que existam no catálogo. */
function limparEscolhas(escolhas: Escolhas, r: PerfilRestricoes): Escolhas {
  const ok = new Set(alimentosPermitidos(r).map((i) => i.alimento.id));
  const out: Escolhas = {};
  for (const [tipo, combos] of Object.entries(escolhas) as [TipoRefeicao, string[][]][]) {
    const limpos = combos.map((c) => [...new Set(c.filter((id) => ok.has(id)))]).filter((c) => c.length > 0);
    if (limpos.length) out[tipo] = limpos;
  }
  return out;
}

function alvosDasRefeicoes(tipos: TipoRefeicao[], metas: Alvo): Alvo[] {
  const soma = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0 };
  for (const t of tipos) for (const k of CHAVES) soma[k] += PERFIL[t][k];
  return tipos.map((t) => {
    const a = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0 };
    for (const k of CHAVES) a[k] = (metas[k] * PERFIL[t][k]) / soma[k];
    return a;
  });
}

function totais(ids: string[], gramas: number[]): Alvo {
  const t = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0 };
  ids.forEach((id, k) => {
    const p = itemCat(id)!.alimento.por100g;
    const f = gramas[k]! / 100;
    for (const c of CHAVES) t[c] += p[c] * f;
  });
  return t;
}

/** Quanto a opção B foge da A, nos mesmos critérios do validador (< 1 = equivalente). */
function notaEquivalencia(a: Alvo, b: Alvo): number {
  let pior = Math.abs(a.kcal - b.kcal) / Math.max(a.kcal, b.kcal, 1) / 0.1;
  for (const k of ["proteinaG", "carboidratoG", "gorduraG"] as const) {
    const lim = Math.max(5, 0.15 * Math.max(a[k], b[k]));
    pior = Math.max(pior, Math.abs(a[k] - b[k]) / lim);
  }
  return pior;
}

export function montarPlano(e: EntradaGerador): ResultadoGerador {
  const estrutura = ESTRUTURA[e.refeicoesPorDia] ?? ESTRUTURA[5]!;
  const rodizio = escolhasPorRodizio(e);
  const daIa = e.escolhas ? limparEscolhas(e.escolhas, e.restricoes) : {};
  const origem: ResultadoGerador["origem"] = e.escolhas && Object.keys(daIa).length ? "ia" : "modelo";
  const escolhas: Escolhas = { ...rodizio, ...daIa };

  // Whey: entra no lanche da tarde (ou no café) de todas as opções, se o usuário usa e gosta.
  const tipoWhey: TipoRefeicao = estrutura.some(([t]) => t === "lanche_tarde") ? "lanche_tarde" : "cafe";

  const diaLivre = e.restricoes.refeicaoLivre?.dia ?? null;
  const candidatosLivre = TIPO_LIVRE[e.refeicaoLivreQual ?? "jantar"] ?? ["jantar"];
  const tipoLivre = candidatosLivre.find((t) => estrutura.some(([x]) => x === t)) ?? "jantar";

  const usos = new Map<string, number>();
  // Planos com muitas calorias (ou poucas refeições) precisam de porções maiores.
  const escala = Math.max(1, (e.metas.kcal / 2000) * (5 / Math.max(3, estrutura.length)));
  const dias: DiaPlano[] = [];
  const construir = (d: number, desloc: number) => {
    const opcoesPorRefeicao: string[][][] = estrutura.map(([tipo]) => {
      const combos = escolhas[tipo] ?? [];
      return [0, 1].map((o) => {
        const c = combos.length ? [...combos[((d - 1) * 2 + o + desloc) % combos.length]!] : [];
        if (tipo === tipoWhey && e.restricoes.usaEGostaDeWhey && !c.includes(WHEY_ID)) c.push(WHEY_ID);
        return c;
      });
    });

    const alvos = alvosDasRefeicoes(estrutura.map(([t]) => t), e.metas);
    const gramasA = ajustarDia(
      estrutura.map((_, r) => ({ ids: opcoesPorRefeicao[r]![0]!, alvo: alvos[r]! })),
      e.metas,
      PESO_REF_A,
      escala,
    );
    // Opção B: entre as combinações disponíveis, a que melhor reproduz os totais da opção A.
    const gramasB: number[][] = [];
    const chavesB: string[] = [];
    let notaB = 0;
    estrutura.forEach(([tipo], r) => {
      const idsA = opcoesPorRefeicao[r]![0]!;
      const alvoB = totais(idsA, gramasA[r]!);
      const chaveA = [...idsA].sort().join("+");
      const pool = [opcoesPorRefeicao[r]![1]!, ...(escolhas[tipo] ?? [])].map((c) => {
        const ids = [...c];
        if (tipo === tipoWhey && e.restricoes.usaEGostaDeWhey && !ids.includes(WHEY_ID)) ids.push(WHEY_ID);
        return ids;
      });
      let melhor: { ids: string[]; g: number[]; nota: number } | null = null;
      for (const ids of pool) {
        const chave = [...ids].sort().join("+");
        if (chave === chaveA && pool.some((c) => [...c].sort().join("+") !== chaveA)) continue;
        const [g] = ajustarDia([{ ids, alvo: alvoB }], alvoB, PESO_REF_B, escala);
        const nota = notaEquivalencia(alvoB, totais(ids, g!)) + (usos.get(chave) ?? 0) * 0.05;
        if (!melhor || nota < melhor.nota) melhor = { ids, g: g!, nota };
      }
      opcoesPorRefeicao[r]![1] = melhor!.ids;
      gramasB.push(melhor!.g);
      chavesB.push([...melhor!.ids].sort().join("+"));
      notaB = Math.max(notaB, melhor!.nota);
    });
    // Ajuste final da opção B no dia inteiro (mantendo cada refeição perto da opção A).
    const alvosB = estrutura.map((_, r) => totais(opcoesPorRefeicao[r]![0]!, gramasA[r]!));
    const gramasBDia = ajustarDia(
      estrutura.map((_, r) => ({ ids: opcoesPorRefeicao[r]![1]!, alvo: alvosB[r]! })),
      e.metas,
      PESO_REF_B,
      escala,
    );
    const gramas = [gramasA, gramasBDia.length ? gramasBDia : gramasB];

    const refeicoes: Refeicao[] = estrutura.map(([tipo], r) => {
      if (diaLivre === d && tipo === tipoLivre)
        return { nome: NOMES_REFEICAO[tipo], livre: true, opcoes: [] };
      return {
        nome: NOMES_REFEICAO[tipo],
        opcoes: [0, 1].map((o) => ({
          itens: opcoesPorRefeicao[r]![o]!.map((id, k) => ({ alimentoId: id, gramas: gramas[o]![r]![k]! })),
        })),
      };
    });
    // Nota do dia: pior desvio das metas (em múltiplos da tolerância) e da equivalência A x B.
    let nota = notaB;
    for (const o of [0, 1]) {
      const t = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0 };
      estrutura.forEach(([tipo], r) => {
        if (diaLivre === d && tipo === tipoLivre) return;
        const x = totais(opcoesPorRefeicao[r]![o]!, gramas[o]![r]!);
        for (const k of CHAVES) t[k] += x[k];
      });
      if (diaLivre === d) continue;
      nota = Math.max(nota, Math.abs(t.kcal - e.metas.kcal) / e.metas.kcal / 0.05);
      for (const k of ["proteinaG", "carboidratoG", "gorduraG"] as const)
        nota = Math.max(nota, Math.abs(t[k] - e.metas[k]) / e.metas[k] / 0.1);
    }
    return { refeicoes, nota, chavesB };
  };

  for (let d = 1; d <= 7; d++) {
    // Tenta outras combinações do rodízio quando o dia não fecha nas metas.
    let melhor = construir(d, 0);
    for (let desloc = 1; desloc < 7 && melhor.nota >= 0.9; desloc++) {
      const c = construir(d, desloc);
      if (c.nota < melhor.nota) melhor = c;
    }
    for (const ch of melhor.chavesB) usos.set(ch, (usos.get(ch) ?? 0) + 1);
    dias.push({ dia: d as DiaSemana, refeicoes: melhor.refeicoes });
  }

  const base = baseDoCatalogo();
  const plano = preencherTotais({ dias }, base);
  const validacao = validarPlano(plano, base, e.metas, e.restricoes);
  return { plano, validacao, origem };
}


