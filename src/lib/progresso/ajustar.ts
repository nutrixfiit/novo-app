// Check-in semanal: a partir das pesagens e da adesão, decide se as calorias mudam
// (motor em src/lib/nutrix/adaptacao.ts) e, se mudarem, recalcula as gramas
// do plano ativo. Nada aqui troca alimentos: só quantidades.
// Funções puras, testadas em tests/progresso/ajustar.test.ts.

import { decidirAdaptacao, type DecisaoAdaptacao, type Pesagem } from "@/lib/nutrix/adaptacao";
import type { ItemRefeicao, Objetivo } from "@/lib/nutrix/types";
import { CATALOGO } from "@/lib/gerador/catalogo";
import { arredondar, totalItens, type DiaSalvo, type OpcaoSalva } from "@/lib/gerador/substituir";

export interface MetaAtual {
  kcal: number;
  proteinaG: number;
  carboidratoG: number;
  gorduraG: number;
  fibraG: number;
}

/** Medidas do check-in (mesmas chaves do questionário). */
export const MEDIDAS = [
  ["cinturaCm", "Cintura"],
  ["abdomenCm", "Abdômen"],
  ["quadrilCm", "Quadril"],
  ["bracoCm", "Braço"],
  ["coxaCm", "Coxa"],
] as const;
export type ChaveMedida = (typeof MEDIDAS)[number][0];

/** Fotos por check-in (frente, lado e costas). */
export const MAX_FOTOS = 3;

/** Intervalo mínimo entre dois ajustes de calorias (a tendência precisa de tempo para aparecer). */
export const DIAS_ENTRE_AJUSTES = 14;

/**
 * Novas metas com a caloria decidida: a proteína e a fibra ficam iguais;
 * a diferença sai (ou entra) de carboidrato e gordura, na mesma proporção que eles têm hoje.
 */
export function metasComNovaKcal(m: MetaAtual, novaKcal: number): MetaAtual {
  const kcalProt = m.proteinaG * 4;
  const kcalCG = m.carboidratoG * 4 + m.gorduraG * 9;
  const f = kcalCG > 0 ? Math.max(0, novaKcal - kcalProt) / kcalCG : 1;
  return {
    kcal: novaKcal,
    proteinaG: m.proteinaG,
    carboidratoG: Math.round(m.carboidratoG * f),
    gorduraG: Math.round(m.gorduraG * f),
    fibraG: m.fibraG,
  };
}

const CAT = new Map(CATALOGO.map((i) => [i.alimento.id, i]));

/** Alimentos que ficam com a mesma porção: verduras e legumes, e as fontes de proteína (a proteína da meta não muda). */
function porcaoFixa(id: string): boolean {
  const i = CAT.get(id);
  if (!i) return true;
  if (i.categoria === "vegetal") return true;
  const p = i.alimento.por100g;
  const kcal = p.proteinaG * 4 + p.carboidratoG * 4 + p.gorduraG * 9 || 1;
  return (p.proteinaG * 4) / kcal >= 0.5;
}

/**
 * Reajusta as gramas de uma refeição para a nova meta: carboidratos, gorduras e frutas sobem ou descem
 * juntos até a refeição chegar nas calorias novas (`fatorKcal` = kcal nova / kcal antiga). Proteínas e verduras ficam iguais.
 */
function reescalarItens(itens: ItemRefeicao[], fatorKcal: number): ItemRefeicao[] {
  const alvoKcal = totalItens(itens).kcal * fatorKcal;
  const fixos = itens.filter((i) => porcaoFixa(i.alimentoId));
  const moveis = itens.filter((i) => !porcaoFixa(i.alimentoId));
  const kMoveis = totalItens(moveis).kcal;
  if (!moveis.length || kMoveis <= 0) return itens;
  const g = Math.min(1.6, Math.max(0.6, (alvoKcal - totalItens(fixos).kcal) / kMoveis));
  const passoDe = (id: string) => (CAT.get(id)!.max <= 40 ? 1 : 5);
  const novos = itens.map((i) => {
    if (porcaoFixa(i.alimentoId)) return i;
    const passo = passoDe(i.alimentoId);
    return { ...i, gramas: Math.max(passo, Math.round((i.gramas * g) / passo) * passo) };
  });
  // O arredondamento das gramas desvia as calorias: corrige um passo de cada vez, sempre no item que mais aproxima.
  for (let volta = 0; volta < 12; volta++) {
    const resto = alvoKcal - totalItens(novos).kcal;
    let melhor: { k: number; gramas: number; erro: number } | null = null;
    novos.forEach((i, k) => {
      if (porcaoFixa(i.alimentoId)) return;
      const passo = passoDe(i.alimentoId);
      const gramas = i.gramas + Math.sign(resto) * passo;
      const orig = itens[k]!.gramas;
      if (gramas < passo || gramas < orig * 0.6 || gramas > orig * 1.6) return;
      const erro = Math.abs(alvoKcal - totalItens(novos.map((x, j) => (j === k ? { ...x, gramas } : x))).kcal);
      if (!melhor || erro < melhor.erro) melhor = { k, gramas, erro };
    });
    const m = melhor as { k: number; gramas: number; erro: number } | null;
    if (!m || m.erro >= Math.abs(resto)) break;
    novos[m.k] = { ...novos[m.k]!, gramas: m.gramas };
  }
  return novos;
}

/**
 * Plano com as gramas ajustadas à nova meta. Mantém os alimentos (inclusive as trocas que o usuário fez)
 * e também ajusta os itens originais guardados para o "desfazer".
 */
export function reescalarPlano(dias: DiaSalvo[], antes: MetaAtual, depois: MetaAtual): DiaSalvo[] {
  // Cada refeição muda na mesma proporção que as calorias do dia.
  const f = antes.kcal > 0 ? depois.kcal / antes.kcal : 1;
  if (Math.abs(f - 1) < 0.005) return dias;
  return dias.map((d) => ({
    ...d,
    refeicoes: d.refeicoes.map((r) =>
      r.livre
        ? r
        : {
            ...r,
            opcoes: r.opcoes.map((op): OpcaoSalva => {
              const itens = reescalarItens(op.itens, f);
              return {
                ...op,
                itens,
                declarado: arredondar(totalItens(itens)),
                ...(op.originalItens ? { originalItens: reescalarItens(op.originalItens, f) } : {}),
              };
            }),
          },
    ),
  }));
}

export interface EntradaCheckin {
  objetivo: Objetivo;
  meta: MetaAtual;
  pisoKcal: number;
  /** Pesagens desde o último ajuste de calorias (ou desde o questionário). */
  pesagens: Pesagem[];
  adesao: number;
  /** Data (yyyy-mm-dd) do último ajuste de calorias, se houver. */
  ultimoAjuste: string | null;
  hoje: string;
}

export interface ResultadoCheckin {
  decisao: DecisaoAdaptacao;
  novaMeta: MetaAtual | null;
}

/** Decide o que fazer com o plano depois de um check-in. */
export function avaliarCheckin(e: EntradaCheckin): ResultadoCheckin {
  const decisao = decidirAdaptacao({
    objetivo: e.objetivo,
    kcalAtual: e.meta.kcal,
    pisoKcal: e.pisoKcal,
    pesagens: e.pesagens,
    adesao: e.adesao,
  });
  if (e.ultimoAjuste) {
    const dias = (Date.parse(e.hoje) - Date.parse(e.ultimoAjuste)) / 86_400_000;
    if (dias < DIAS_ENTRE_AJUSTES && (decisao.acao === "reduzir" || decisao.acao === "aumentar"))
      return {
        decisao: {
          ...decisao,
          acao: "aguardar_dados",
          novaKcal: e.meta.kcal,
          justificativa: `O plano foi ajustado há ${Math.round(dias)} dias. Esperamos ao menos ${DIAS_ENTRE_AJUSTES} dias entre um ajuste e outro para ver o efeito.`,
        },
        novaMeta: null,
      };
  }
  const muda = (decisao.acao === "reduzir" || decisao.acao === "aumentar") && decisao.novaKcal !== e.meta.kcal;
  return { decisao, novaMeta: muda ? metasComNovaKcal(e.meta, decisao.novaKcal) : null };
}

/** Frase curta, para o usuário, sobre o que aconteceu com o plano. */
export function mensagemParaUsuario(d: DecisaoAdaptacao, kcalAntes: number): string {
  switch (d.acao) {
    case "reduzir":
      return `Seu peso ficou parado nas últimas semanas, então ajustamos o plano: ${kcalAntes - d.novaKcal} kcal a menos por dia, só nas quantidades. Os alimentos continuam os mesmos.`;
    case "aumentar":
      return `Você está indo mais rápido que o ideal para o seu objetivo, então ajustamos o plano: ${d.novaKcal - kcalAntes} kcal a mais por dia, só nas quantidades. Os alimentos continuam os mesmos.`;
    case "reforcar_adesao":
      return "Seu plano continua igual. Antes de mexer nas calorias, vale tentar seguir mais o cardápio: troque o que for difícil e conte com a gente.";
    case "aguardar_dados":
      return "Check-in salvo! Precisamos de pelo menos 3 pesagens em 2 semanas para saber se o plano precisa mudar. Continue registrando toda semana.";
    default:
      return "Você está no ritmo certo para o seu objetivo. O plano continua igual.";
  }
}
