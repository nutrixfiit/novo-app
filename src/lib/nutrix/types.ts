// Tipos centrais da NutriX (motor de cálculo e validação).

export type Sexo = "masculino" | "feminino";

export type Objetivo =
  | "emagrecimento"
  | "perda_gordura_preservando_massa"
  | "ganho_massa"
  | "hipertrofia_controle_gordura"
  | "manutencao"
  | "reeducacao_alimentar"
  | "qualidade_alimentar";

export type NivelAtividade =
  | "sedentario"
  | "pouco_ativo"
  | "moderadamente_ativo"
  | "muito_ativo"
  | "extremamente_ativo";

export interface DadosFisicos {
  idade: number; // anos
  sexo: Sexo;
  pesoKg: number;
  alturaCm: number;
  percentualGordura?: number; // 0-100, opcional
}

export interface Macros {
  kcal: number;
  proteinaG: number;
  carboidratoG: number;
  gorduraG: number;
  fibraG: number;
}

export interface MetasNutricionais extends Macros {
  tmb: number;
  get: number;
  formulaTmb: "mifflin_st_jeor" | "katch_mcardle";
  aguaMl: number;
  pesoReferenciaKg: number;
  ajusteCaloricoPct: number; // ex.: -0.20 = déficit de 20%
  avisos: string[];
}

/** Alimento da base nutricional (valores por 100 g, no estado indicado). */
export interface Alimento {
  id: string;
  nome: string;
  estado: "cru" | "cozido" | "pronto";
  fonte: "TBCA" | "TACO" | "USDA" | "rotulo" | "teste";
  por100g: Macros;
  /** Grupos usados para restrições: ex. "lactose", "gluten", "ovo", "carne", "peixe", "whey". */
  tags: string[];
  /** Medidas caseiras: nome -> gramas. Ex.: { "colher de sopa cheia": 25 } */
  medidas?: Record<string, number>;
}

export interface ItemRefeicao {
  alimentoId: string;
  gramas: number;
}

export interface OpcaoRefeicao {
  itens: ItemRefeicao[];
  /** Totais declarados (os que serão mostrados ao usuário). O validador confere. */
  declarado?: Macros;
}

export interface Refeicao {
  nome: string; // "Café da manhã"
  horario?: string; // "07:00"
  livre?: boolean; // refeição livre: sem opções obrigatórias
  opcoes: OpcaoRefeicao[]; // 2 opções, exceto refeição livre
}

export interface DiaPlano {
  dia: number; // 1..6
  refeicoes: Refeicao[];
}

export interface PlanoAlimentar {
  dias: DiaPlano[];
}

export interface PerfilRestricoes {
  /** Alimentos que o usuário não gosta / não consegue comer (ids ou nomes normalizados). */
  alimentosRejeitados: string[];
  /** Tags proibidas por alergia, intolerância ou dieta (ex.: "lactose", "carne"). */
  tagsProibidas: string[];
  usaEGostaDeWhey: boolean;
}
