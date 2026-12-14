// Motor de cálculo energético e de macronutrientes da NutriX.
// Todas as regras numéricas ficam centralizadas em PARAMETROS para revisão por nutricionista.

import type { DadosFisicos, MetasNutricionais, NivelAtividade, Objetivo } from "./types";

export const PARAMETROS = {
  fatorAtividade: {
    sedentario: 1.2,
    pouco_ativo: 1.375,
    moderadamente_ativo: 1.55,
    muito_ativo: 1.725,
    extremamente_ativo: 1.9,
  } satisfies Record<NivelAtividade, number>,

  /** Ajuste sobre o GET por objetivo (negativo = déficit). */
  ajusteObjetivo: {
    emagrecimento: -0.2,
    perda_gordura_preservando_massa: -0.15,
    ganho_massa: 0.1,
    hipertrofia_controle_gordura: 0.05,
    manutencao: 0,
    reeducacao_alimentar: 0, // vira -0.05 se IMC >= 25 (ver calcularMetas)
    qualidade_alimentar: 0,
  } satisfies Record<Objetivo, number>,

  /** Limites absolutos para evitar déficits/superávits exagerados (kcal/dia). */
  deficitMaxKcal: 750,
  superavitMaxKcal: 500,
  /** Piso calórico absoluto por sexo; o piso real é o maior entre este e a TMB. */
  pisoKcal: { masculino: 1500, feminino: 1200 },

  /** Proteína em g por kg de peso de referência. */
  proteinaGKg: {
    emagrecimento: 1.8,
    perda_gordura_preservando_massa: 2.2,
    ganho_massa: 1.8,
    hipertrofia_controle_gordura: 2.0,
    manutencao: 1.6,
    reeducacao_alimentar: 1.4,
    qualidade_alimentar: 1.4,
  } satisfies Record<Objetivo, number>,
  proteinaExtraIdoso: 0.2, // idade >= 65
  proteinaMaxGKg: 2.4,

  /** Gordura em g/kg; limitada entre 20% e 35% das calorias. */
  gorduraGKgDeficit: 0.8,
  gorduraGKgPadrao: 1.0,
  gorduraMinPct: 0.2,
  gorduraMaxPct: 0.35,

  carboidratoMinG: 100,
  fibraGPor1000Kcal: 14,
  fibraMinG: 25,
  aguaMlKg: 35,
  aguaExtraMl: { muito_ativo: 500, extremamente_ativo: 750 } as Partial<Record<NivelAtividade, number>>,
} as const;

export function imc(d: DadosFisicos): number {
  const m = d.alturaCm / 100;
  return d.pesoKg / (m * m);
}

/** Mifflin-St Jeor (1990). */
export function tmbMifflin(d: DadosFisicos): number {
  const base = 10 * d.pesoKg + 6.25 * d.alturaCm - 5 * d.idade;
  return d.sexo === "masculino" ? base + 5 : base - 161;
}

/** Katch-McArdle: usa massa magra quando o % de gordura é conhecido. */
export function tmbKatchMcArdle(d: DadosFisicos): number {
  if (d.percentualGordura == null) throw new Error("percentualGordura obrigatório");
  const massaMagra = d.pesoKg * (1 - d.percentualGordura / 100);
  return 370 + 21.6 * massaMagra;
}

/**
 * Peso de referência para proteína/gordura: em obesidade (IMC >= 30) usa o peso ajustado,
 * evitando metas de proteína infladas pelo excesso de gordura.
 */
export function pesoReferencia(d: DadosFisicos): number {
  if (imc(d) < 30) return d.pesoKg;
  const m = d.alturaCm / 100;
  const pesoIdeal = 25 * m * m;
  return pesoIdeal + 0.25 * (d.pesoKg - pesoIdeal);
}

function validarDados(d: DadosFisicos) {
  const erros: string[] = [];
  if (!(d.idade >= 18 && d.idade <= 100)) erros.push("idade deve estar entre 18 e 100 anos");
  if (!(d.pesoKg >= 30 && d.pesoKg <= 300)) erros.push("peso deve estar entre 30 e 300 kg");
  if (!(d.alturaCm >= 120 && d.alturaCm <= 230)) erros.push("altura deve estar entre 120 e 230 cm");
  if (d.percentualGordura != null && !(d.percentualGordura >= 3 && d.percentualGordura <= 70))
    erros.push("percentual de gordura deve estar entre 3 e 70");
  if (erros.length) throw new Error("Dados inválidos: " + erros.join("; "));
}

const arred = (n: number, passo = 1) => Math.round(n / passo) * passo;

export function calcularMetas(
  d: DadosFisicos,
  atividade: NivelAtividade,
  objetivo: Objetivo,
): MetasNutricionais {
  validarDados(d);
  const P = PARAMETROS;
  const avisos: string[] = [];

  const usaKatch = d.percentualGordura != null;
  const tmb = usaKatch ? tmbKatchMcArdle(d) : tmbMifflin(d);
  const get = tmb * P.fatorAtividade[atividade];

  let ajustePct: number = P.ajusteObjetivo[objetivo];
  if (objetivo === "reeducacao_alimentar" && imc(d) >= 25) ajustePct = -0.05;

  let ajusteKcal = get * ajustePct;
  if (ajusteKcal < -P.deficitMaxKcal) {
    ajusteKcal = -P.deficitMaxKcal;
    avisos.push(`Déficit limitado a ${P.deficitMaxKcal} kcal/dia para evitar restrição exagerada.`);
  }
  if (ajusteKcal > P.superavitMaxKcal) {
    ajusteKcal = P.superavitMaxKcal;
    avisos.push(`Superávit limitado a ${P.superavitMaxKcal} kcal/dia para controlar ganho de gordura.`);
  }

  let kcal = get + ajusteKcal;
  const piso = Math.max(P.pisoKcal[d.sexo], tmb);
  if (kcal < piso) {
    kcal = piso;
    avisos.push("Calorias elevadas ao piso de segurança (não abaixo da TMB nem do mínimo por sexo).");
  }
  kcal = arred(kcal, 10);

  // Proteína
  const pesoRef = pesoReferencia(d);
  let protGKg: number = P.proteinaGKg[objetivo];
  if (d.idade >= 65) protGKg += P.proteinaExtraIdoso;
  protGKg = Math.min(protGKg, P.proteinaMaxGKg);
  let proteinaG = arred(protGKg * pesoRef);

  // Gordura
  const gKg = ajusteKcal < 0 ? P.gorduraGKgDeficit : P.gorduraGKgPadrao;
  let gorduraG = gKg * pesoRef;
  gorduraG = Math.min(Math.max(gorduraG, (kcal * P.gorduraMinPct) / 9), (kcal * P.gorduraMaxPct) / 9);
  gorduraG = arred(gorduraG);

  // Carboidrato = restante
  let carboidratoG = arred((kcal - proteinaG * 4 - gorduraG * 9) / 4);
  if (carboidratoG < P.carboidratoMinG) {
    // Reduz gordura até o mínimo, depois proteína até 1.6 g/kg, para garantir carboidrato mínimo.
    const gorduraMin = arred((kcal * P.gorduraMinPct) / 9);
    while (carboidratoG < P.carboidratoMinG && gorduraG > gorduraMin) {
      gorduraG -= 1;
      carboidratoG = arred((kcal - proteinaG * 4 - gorduraG * 9) / 4);
    }
    const protMin = arred(1.6 * pesoRef);
    while (carboidratoG < P.carboidratoMinG && proteinaG > protMin) {
      proteinaG -= 1;
      carboidratoG = arred((kcal - proteinaG * 4 - gorduraG * 9) / 4);
    }
    if (carboidratoG < P.carboidratoMinG)
      avisos.push("Carboidrato abaixo do mínimo recomendado; revisar com nutricionista.");
  }

  // Recalcula kcal a partir dos macros arredondados para manter coerência total.
  const kcalMacros = proteinaG * 4 + carboidratoG * 4 + gorduraG * 9;

  const fibraG = Math.max(P.fibraMinG, arred((kcalMacros / 1000) * P.fibraGPor1000Kcal));
  const aguaMl = arred(d.pesoKg * P.aguaMlKg + (P.aguaExtraMl[atividade] ?? 0), 50);

  return {
    tmb: arred(tmb),
    get: arred(get),
    formulaTmb: usaKatch ? "katch_mcardle" : "mifflin_st_jeor",
    kcal: kcalMacros,
    proteinaG,
    carboidratoG,
    gorduraG,
    fibraG,
    aguaMl,
    pesoReferenciaKg: Math.round(pesoRef * 10) / 10,
    ajusteCaloricoPct: Math.round((ajusteKcal / get) * 1000) / 1000,
    avisos,
  };
}
