// Validador do plano alimentar: recalcula tudo a partir dos ingredientes e confere as regras
// obrigatórias da especificação (seções 2, 4, 9 e 14). Um plano com qualquer erro não pode ser liberado.

import type {
  Alimento,
  ItemRefeicao,
  Macros,
  MetasNutricionais,
  OpcaoRefeicao,
  PerfilRestricoes,
  PlanoAlimentar,
  DiaPlano,
} from "./types";

export type BaseAlimentos = Map<string, Alimento>;

export const TOLERANCIAS = {
  /** Totais declarados x recalculados (arredondamento). */
  declaradoKcal: 5,
  declaradoMacroG: 1,
  /** Opção 1 x opção 2 da mesma refeição. */
  equivalenciaKcalPct: 0.1,
  equivalenciaMacroPct: 0.15,
  equivalenciaMacroMinG: 5,
  /** Total do dia x metas. */
  diaKcalPct: 0.05,
  diaMacroPct: 0.1,
  diasPlano: 7,
  maxRefeicoesLivres: 1,
  maxRepeticoesMesmaOpcao: 2,
};

const ZERO: Macros = { kcal: 0, proteinaG: 0, carboidratoG: 0, gorduraG: 0, fibraG: 0 };
const CAMPOS = ["kcal", "proteinaG", "carboidratoG", "gorduraG", "fibraG"] as const;

export function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function somar(a: Macros, b: Macros): Macros {
  return {
    kcal: a.kcal + b.kcal,
    proteinaG: a.proteinaG + b.proteinaG,
    carboidratoG: a.carboidratoG + b.carboidratoG,
    gorduraG: a.gorduraG + b.gorduraG,
    fibraG: a.fibraG + b.fibraG,
  };
}

export function macrosItem(item: ItemRefeicao, base: BaseAlimentos): Macros {
  const a = base.get(item.alimentoId);
  if (!a) throw new Error(`Alimento não encontrado na base: ${item.alimentoId}`);
  const f = item.gramas / 100;
  return {
    kcal: a.por100g.kcal * f,
    proteinaG: a.por100g.proteinaG * f,
    carboidratoG: a.por100g.carboidratoG * f,
    gorduraG: a.por100g.gorduraG * f,
    fibraG: a.por100g.fibraG * f,
  };
}

export function totalOpcao(op: OpcaoRefeicao, base: BaseAlimentos): Macros {
  return op.itens.reduce((acc, it) => somar(acc, macrosItem(it, base)), ZERO);
}

export function arredondarMacros(m: Macros): Macros {
  return {
    kcal: Math.round(m.kcal),
    proteinaG: Math.round(m.proteinaG),
    carboidratoG: Math.round(m.carboidratoG),
    gorduraG: Math.round(m.gorduraG),
    fibraG: Math.round(m.fibraG),
  };
}

/** Preenche os totais declarados de cada opção com os valores recalculados (nunca inventados). */
export function preencherTotais(plano: PlanoAlimentar, base: BaseAlimentos): PlanoAlimentar {
  return {
    dias: plano.dias.map((d) => ({
      ...d,
      refeicoes: d.refeicoes.map((r) => ({
        ...r,
        opcoes: r.opcoes.map((o) => ({ ...o, declarado: arredondarMacros(totalOpcao(o, base)) })),
      })),
    })),
  };
}

export interface ResultadoValidacao {
  ok: boolean;
  erros: string[];
  avisos: string[];
  /** Totais diários recalculados, por dia e por índice de opção (0 = opção 1, 1 = opção 2). */
  totaisDiarios: { dia: number; porOpcao: Macros[]; temRefeicaoLivre: boolean }[];
}

function proibido(a: Alimento, r: PerfilRestricoes): string | null {
  const nome = normalizar(a.nome);
  for (const rej of r.alimentosRejeitados) {
    const n = normalizar(rej);
    if (!n) continue;
    if (a.id === rej || nome === n || nome.includes(n)) return `alimento rejeitado pelo usuário ("${rej}")`;
  }
  for (const t of r.tagsProibidas) {
    if (a.tags.includes(t)) return `restrição obrigatória ("${t}")`;
  }
  return null;
}

const ehWhey = (a: Alimento) => a.tags.includes("whey");

export function validarPlano(
  plano: PlanoAlimentar,
  base: BaseAlimentos,
  metas: Pick<MetasNutricionais, "kcal" | "proteinaG" | "carboidratoG" | "gorduraG">,
  restricoes: PerfilRestricoes,
  tol = TOLERANCIAS,
): ResultadoValidacao {
  const erros: string[] = [];
  const avisos: string[] = [];
  const totaisDiarios: ResultadoValidacao["totaisDiarios"] = [];
  let refeicoesLivres = 0;
  let temWhey = false;
  const contagemOpcoes = new Map<string, number>();

  if (plano.dias.length !== tol.diasPlano)
    erros.push(`O plano deve ter ${tol.diasPlano} dias, de segunda a domingo (tem ${plano.dias.length}).`);
  const diasVistos = new Set(plano.dias.map((d) => d.dia));
  for (let d = 1; d <= tol.diasPlano; d++)
    if (!diasVistos.has(d as DiaPlano["dia"])) erros.push(`Falta o dia ${d} da semana no plano.`);
  if (diasVistos.size !== plano.dias.length) erros.push("O plano tem dias da semana repetidos.");
  const diaLivreEscolhido = restricoes.refeicaoLivre?.dia ?? null;

  for (const dia of plano.dias) {
    const porOpcao: Macros[] = [ZERO, ZERO];
    let temLivre = false;

    for (const ref of dia.refeicoes) {
      const local = `Dia ${dia.dia}, ${ref.nome}`;
      if (ref.livre) {
        temLivre = true;
        refeicoesLivres++;
        if (diaLivreEscolhido === null)
          erros.push(`${local}: refeição livre incluída, mas o usuário não pediu refeição livre.`);
        else if (dia.dia !== diaLivreEscolhido)
          erros.push(`${local}: refeição livre no dia errado (o usuário escolheu o dia ${diaLivreEscolhido}).`);
        continue;
      }
      if (ref.opcoes.length !== 2) {
        erros.push(`${local}: precisa de exatamente 2 opções (tem ${ref.opcoes.length}).`);
        continue;
      }

      const totais: Macros[] = [];
      ref.opcoes.forEach((op, i) => {
        const localOp = `${local}, opção ${i + 1}`;
        if (op.itens.length === 0) erros.push(`${localOp}: sem alimentos.`);
        let opcaoValida = true;
        for (const it of op.itens) {
          const a = base.get(it.alimentoId);
          if (!a) {
            erros.push(`${localOp}: alimento "${it.alimentoId}" não existe na base nutricional.`);
            opcaoValida = false;
            continue;
          }
          if (!(it.gramas > 0)) erros.push(`${localOp}: quantidade inválida para ${a.nome}.`);
          const motivo = proibido(a, restricoes);
          if (motivo) erros.push(`${localOp}: ${a.nome} viola ${motivo}.`);
          if (ehWhey(a)) temWhey = true;
        }
        if (!opcaoValida) {
          totais.push(ZERO);
          return;
        }
        const t = totalOpcao(op, base);
        totais.push(t);

        if (op.declarado) {
          for (const c of CAMPOS) {
            const lim = c === "kcal" ? tol.declaradoKcal : tol.declaradoMacroG;
            if (Math.abs(op.declarado[c] - t[c]) > lim)
              erros.push(
                `${localOp}: ${c} declarado (${op.declarado[c]}) não bate com a soma dos ingredientes (${t[c].toFixed(1)}).`,
              );
          }
        } else {
          avisos.push(`${localOp}: sem totais declarados; use preencherTotais antes de exibir.`);
        }

        const chave = op.itens.map((x) => x.alimentoId).sort().join("+");
        contagemOpcoes.set(chave, (contagemOpcoes.get(chave) ?? 0) + 1);
      });

      const [t1, t2] = totais;
      if (t1 && t2 && t1.kcal > 0 && t2.kcal > 0) {
        const difKcal = Math.abs(t1.kcal - t2.kcal) / Math.max(t1.kcal, t2.kcal);
        if (difKcal > tol.equivalenciaKcalPct)
          erros.push(`${local}: opções não equivalentes em calorias (${Math.round(t1.kcal)} x ${Math.round(t2.kcal)} kcal).`);
        for (const c of ["proteinaG", "carboidratoG", "gorduraG"] as const) {
          const dif = Math.abs(t1[c] - t2[c]);
          const lim = Math.max(tol.equivalenciaMacroMinG, tol.equivalenciaMacroPct * Math.max(t1[c], t2[c]));
          if (dif > lim)
            erros.push(`${local}: opções não equivalentes em ${c} (${t1[c].toFixed(0)} x ${t2[c].toFixed(0)} g).`);
        }
      }
      porOpcao[0] = somar(porOpcao[0]!, t1 ?? ZERO);
      porOpcao[1] = somar(porOpcao[1]!, t2 ?? ZERO);
    }

    totaisDiarios.push({ dia: dia.dia, porOpcao, temRefeicaoLivre: temLivre });

    if (temLivre) {
      const restante = metas.kcal - porOpcao[0]!.kcal;
      avisos.push(`Dia ${dia.dia}: tem refeição livre; orçamento restante ≈ ${Math.round(restante)} kcal.`);
      if (restante < 0) erros.push(`Dia ${dia.dia}: refeições fixas já ultrapassam a meta, sem espaço para a refeição livre.`);
      continue;
    }

    porOpcao.forEach((t, i) => {
      const local = `Dia ${dia.dia} (todas opção ${i + 1})`;
      const dk = Math.abs(t.kcal - metas.kcal) / metas.kcal;
      if (dk > tol.diaKcalPct)
        erros.push(`${local}: ${Math.round(t.kcal)} kcal, fora da meta de ${metas.kcal} kcal (±${tol.diaKcalPct * 100}%).`);
      for (const c of ["proteinaG", "carboidratoG", "gorduraG"] as const) {
        const d = Math.abs(t[c] - metas[c]) / metas[c];
        if (d > tol.diaMacroPct)
          erros.push(`${local}: ${c} ${Math.round(t[c])} g, fora da meta de ${metas[c]} g (±${tol.diaMacroPct * 100}%).`);
      }
    });
  }

  if (diaLivreEscolhido !== null && refeicoesLivres === 0)
    erros.push(`O usuário pediu refeição livre no dia ${diaLivreEscolhido}, mas o plano não tem nenhuma.`);
  if (refeicoesLivres > tol.maxRefeicoesLivres)
    erros.push(`Máximo de ${tol.maxRefeicoesLivres} refeição livre no plano (tem ${refeicoesLivres}).`);

  if (restricoes.usaEGostaDeWhey && !temWhey)
    erros.push("Regra do whey: o usuário usa e gosta de whey, mas nenhuma refeição inclui whey.");
  if (!restricoes.usaEGostaDeWhey && temWhey)
    erros.push("Regra do whey: whey incluído para usuário que não usa ou não gosta.");

  for (const [chave, n] of contagemOpcoes)
    if (n > tol.maxRepeticoesMesmaOpcao)
      avisos.push(`Pouca variedade: a combinação [${chave}] aparece ${n} vezes no plano.`);

  return { ok: erros.length === 0, erros, avisos, totaisDiarios };
}
