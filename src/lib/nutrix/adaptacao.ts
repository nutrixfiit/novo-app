// Adaptação gradual da dieta (seção 11): decide se as calorias mudam com base na tendência de peso,
// na adesão e no objetivo. Nunca reage a uma única pesagem.

import type { Objetivo } from "./types";

export interface Pesagem {
  data: string; // ISO yyyy-mm-dd
  pesoKg: number;
}

export interface EntradaAdaptacao {
  objetivo: Objetivo;
  kcalAtual: number;
  pisoKcal: number; // max(TMB, mínimo por sexo)
  pesagens: Pesagem[];
  /** Adesão autodeclarada ao plano no período, 0-1. */
  adesao: number;
}

export interface DecisaoAdaptacao {
  acao: "manter" | "reduzir" | "aumentar" | "aguardar_dados" | "reforcar_adesao";
  novaKcal: number;
  tendenciaKgSemana: number | null;
  taxaPctSemana: number | null;
  justificativa: string;
}

/** Faixa esperada de variação de peso por semana, em % do peso corporal. */
export const FAIXA_ESPERADA: Record<Objetivo, [number, number]> = {
  emagrecimento: [-1.0, -0.5],
  perda_gordura_preservando_massa: [-0.75, -0.25],
  ganho_massa: [0.25, 0.5],
  hipertrofia_controle_gordura: [0.1, 0.25],
  manutencao: [-0.25, 0.25],
  reeducacao_alimentar: [-0.5, 0.1],
  qualidade_alimentar: [-0.25, 0.25],
};

export const REGRAS_ADAPTACAO = {
  minDias: 14,
  minPesagens: 3,
  adesaoMinima: 0.7,
  passoKcal: 150,
  passoMaxPct: 0.1,
};

const DIA_MS = 86_400_000;

/** Tendência por regressão linear (kg/semana), menos sensível a uma pesagem isolada. */
export function tendencia(pesagens: Pesagem[]): number | null {
  if (pesagens.length < 2) return null;
  const ord = [...pesagens].sort((a, b) => a.data.localeCompare(b.data));
  const t0 = Date.parse(ord[0]!.data);
  const xs = ord.map((p) => (Date.parse(p.data) - t0) / DIA_MS);
  const ys = ord.map((p) => p.pesoKg);
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i]! - mx) * (ys[i]! - my);
    den += (xs[i]! - mx) ** 2;
  }
  if (den === 0) return null;
  return (num / den) * 7;
}

export function decidirAdaptacao(e: EntradaAdaptacao): DecisaoAdaptacao {
  const R = REGRAS_ADAPTACAO;
  const ord = [...e.pesagens].sort((a, b) => a.data.localeCompare(b.data));
  const dias = ord.length >= 2 ? (Date.parse(ord.at(-1)!.data) - Date.parse(ord[0]!.data)) / DIA_MS : 0;

  if (ord.length < R.minPesagens || dias < R.minDias) {
    return {
      acao: "aguardar_dados",
      novaKcal: e.kcalAtual,
      tendenciaKgSemana: tendencia(ord),
      taxaPctSemana: null,
      justificativa: `Dados insuficientes: são necessárias ao menos ${R.minPesagens} pesagens em ${R.minDias} dias antes de mudar calorias.`,
    };
  }

  const tend = tendencia(ord)!;
  const pesoMedio = ord.reduce((s, p) => s + p.pesoKg, 0) / ord.length;
  const taxa = (tend / pesoMedio) * 100;
  const [min, max] = FAIXA_ESPERADA[e.objetivo];
  const fmt = (x: number) => x.toFixed(2).replace(".", ",");

  if (e.adesao < R.adesaoMinima) {
    return {
      acao: "reforcar_adesao",
      novaKcal: e.kcalAtual,
      tendenciaKgSemana: tend,
      taxaPctSemana: taxa,
      justificativa: `Adesão de ${Math.round(e.adesao * 100)}% está abaixo de ${R.adesaoMinima * 100}%; calorias mantidas. Prioridade é entender as dificuldades e facilitar o plano.`,
    };
  }

  const passo = Math.min(R.passoKcal, e.kcalAtual * R.passoMaxPct);

  if (taxa > max) {
    // Ganhando (ou perdendo) menos do que o esperado: reduz.
    const nova = Math.max(e.pisoKcal, Math.round((e.kcalAtual - passo) / 10) * 10);
    return {
      acao: nova < e.kcalAtual ? "reduzir" : "manter",
      novaKcal: nova,
      tendenciaKgSemana: tend,
      taxaPctSemana: taxa,
      justificativa:
        nova < e.kcalAtual
          ? `Variação de ${fmt(taxa)}%/semana acima da faixa esperada (${fmt(min)} a ${fmt(max)}%). Redução gradual de ${e.kcalAtual - nova} kcal.`
          : "Variação acima do esperado, mas as calorias já estão no piso de segurança. Encaminhar para avaliação profissional.",
    };
  }
  if (taxa < min) {
    const nova = Math.round((e.kcalAtual + passo) / 10) * 10;
    return {
      acao: "aumentar",
      novaKcal: nova,
      tendenciaKgSemana: tend,
      taxaPctSemana: taxa,
      justificativa: `Variação de ${fmt(taxa)}%/semana abaixo da faixa esperada (${fmt(min)} a ${fmt(max)}%). Aumento gradual de ${nova - e.kcalAtual} kcal.`,
    };
  }
  return {
    acao: "manter",
    novaKcal: e.kcalAtual,
    tendenciaKgSemana: tend,
    taxaPctSemana: taxa,
    justificativa: `Variação de ${fmt(taxa)}%/semana dentro da faixa esperada (${fmt(min)} a ${fmt(max)}%). Manter o plano.`,
  };
}
