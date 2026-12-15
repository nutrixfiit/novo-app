// Catálogo de alimentos usados pelo gerador de planos.
// Valores por 100 g copiados da TACO 4ª ed. (tabela public.alimentos do Supabase, mesmo id).
// As medidas caseiras são aproximações de referência e devem ser revisadas pelo nutricionista.

import type { Alimento } from "@/lib/nutrix/types";

export type Categoria =
  | "proteina" // prato principal: carnes, peixes, ovos, tofu
  | "carboidrato" // prato principal: arroz, batata, mandioca...
  | "leguminosa" // feijão, lentilha
  | "vegetal"
  | "gordura" // azeite
  | "pao" // café da manhã e lanches
  | "proteina_leve" // café/lanche: ovo, queijo, iogurte, whey
  | "fruta"
  | "oleaginosa";

export interface ItemCatalogo {
  alimento: Alimento;
  categoria: Categoria;
  /** Nome curto mostrado no plano. */
  nome: string;
  /** Rótulos do questionário que correspondem a este alimento (preferências). */
  preferencias: string[];
  /** Quantidade de partida (g) antes do ajuste matemático. */
  gramasBase: number;
  /** Limites razoáveis de porção (g). */
  min: number;
  max: number;
  medida: { nome: string; gramas: number };
}

type Linha = [
  id: number,
  nomeTaco: string,
  estado: Alimento["estado"],
  kcal: number,
  p: number,
  c: number,
  g: number,
  f: number,
  tags: string[],
  categoria: Categoria,
  nome: string,
  preferencias: string[],
  gramasBase: number,
  min: number,
  max: number,
  medida: [string, number],
];

const LINHAS: Linha[] = [
  // Proteínas do almoço e jantar
  [410, "Frango, peito, sem pele, grelhado", "cozido", 159, 32, 0, 2.5, 0, ["carne", "origem_animal"], "proteina", "Peito de frango grelhado", ["Frango"], 120, 60, 250, ["filé médio", 100]],
  [377, "Carne, bovina, patinho, sem gordura, grelhado", "cozido", 219, 35.9, 0, 7.3, 0, ["carne", "origem_animal"], "proteina", "Patinho grelhado", ["Carne bovina"], 110, 60, 220, ["bife médio", 100]],
  [326, "Carne, bovina, acém, moído, cozido", "cozido", 212, 26.7, 0, 10.9, 0, ["carne", "origem_animal"], "proteina", "Carne moída (acém)", ["Carne bovina"], 110, 60, 200, ["colher de sopa cheia", 25]],
  [432, "Porco, lombo, assado", "cozido", 210, 35.7, 0, 6.4, 0, ["carne", "origem_animal"], "proteina", "Lombo suíno assado", ["Carne suína"], 110, 60, 200, ["fatia média", 60]],
  [301, "Merluza, filé, assado", "cozido", 122, 26.6, 0, 0.9, 0, ["origem_animal", "peixe"], "proteina", "Filé de merluza assado", ["Peixe"], 140, 80, 280, ["filé médio", 120]],
  [317, "Salmão, sem pele, fresco, grelhado", "cozido", 243, 26.1, 0, 14.5, 0, ["origem_animal", "peixe"], "proteina", "Salmão grelhado", ["Peixe"], 110, 60, 200, ["posta média", 120]],
  [277, "Atum, conserva em óleo", "pronto", 166, 26.2, 0, 6, 0, ["origem_animal", "peixe"], "proteina", "Atum em conserva (drenado)", ["Atum/sardinha em lata"], 100, 50, 180, ["lata drenada", 120]],
  [284, "Camarão, Rio Grande, grande, cozido", "cozido", 90, 19, 0, 1, 0, ["frutos_do_mar", "origem_animal"], "proteina", "Camarão cozido", ["Frutos do mar"], 150, 80, 280, ["colher de sopa cheia", 20]],
  [488, "Ovo, de galinha, inteiro, cozido/10minutos", "cozido", 146, 13.3, 0.6, 9.5, 0, ["origem_animal", "ovo"], "proteina", "Ovo cozido", ["Ovos"], 150, 50, 200, ["unidade", 50]],
  [584, "Soja, queijo (tofu)", "pronto", 64, 6.6, 2.1, 4, 0.8, ["soja"], "proteina", "Tofu", ["Tofu/soja"], 200, 100, 350, ["fatia média", 50]],
  // Carboidratos do almoço e jantar
  [3, "Arroz, tipo 1, cozido", "cozido", 128, 2.5, 28.1, 0.2, 1.6, [], "carboidrato", "Arroz branco", ["Arroz branco"], 120, 40, 300, ["colher de sopa cheia", 25]],
  [1, "Arroz, integral, cozido", "cozido", 124, 2.6, 25.8, 1, 2.7, [], "carboidrato", "Arroz integral", ["Arroz integral"], 120, 40, 300, ["colher de sopa cheia", 25]],
  [91, "Batata, inglesa, cozida", "cozido", 52, 1.2, 11.9, 0, 1.3, [], "carboidrato", "Batata cozida", ["Batata"], 200, 80, 450, ["unidade média", 130]],
  [88, "Batata, doce, cozida", "cozido", 77, 0.6, 18.4, 0.1, 2.2, [], "carboidrato", "Batata-doce cozida", ["Batata-doce"], 180, 60, 400, ["unidade média", 150]],
  [129, "Mandioca, cozida", "cozido", 125, 0.6, 30.1, 0.3, 1.6, [], "carboidrato", "Mandioca cozida", ["Mandioca/aipim"], 120, 40, 300, ["pedaço médio", 70]],
  [45, "Milho, verde, enlatado, drenado", "pronto", 98, 3.2, 17.1, 2.4, 4.6, [], "carboidrato", "Milho verde", ["Milho"], 100, 40, 250, ["colher de sopa cheia", 25]],
  // Leguminosas
  [561, "Feijão, carioca, cozido", "cozido", 76, 4.8, 13.6, 0.5, 8.5, [], "leguminosa", "Feijão carioca", ["Feijão", "Feijão/lentilha/grão-de-bico"], 86, 40, 250, ["concha média", 86]],
  [567, "Feijão, preto, cozido", "cozido", 77, 4.5, 14, 0.5, 8.4, [], "leguminosa", "Feijão preto", ["Feijão", "Feijão/lentilha/grão-de-bico"], 86, 40, 250, ["concha média", 86]],
  [577, "Lentilha, cozida", "cozido", 93, 6.3, 16.3, 0.5, 7.9, [], "leguminosa", "Lentilha", ["Feijão/lentilha/grão-de-bico"], 90, 40, 250, ["concha média", 90]],
  // Vegetais (porção fixa, não entram no ajuste)
  [78, "Alface, crespa, crua", "cru", 11, 1.3, 1.7, 0.2, 1.8, [], "vegetal", "Alface", ["Alface"], 40, 40, 40, ["prato de sobremesa", 40]],
  [157, "Tomate, com semente, cru", "cru", 15, 1.1, 3.1, 0.2, 1.2, [], "vegetal", "Tomate", ["Tomate"], 60, 60, 60, ["unidade média", 120]],
  [110, "Cenoura, crua", "cru", 34, 1.3, 7.7, 0.2, 3.2, [], "vegetal", "Cenoura ralada", ["Cenoura"], 50, 50, 50, ["colher de sopa cheia", 12]],
  [100, "Brócolis, cozido", "cozido", 25, 2.1, 4.4, 0.5, 3.4, [], "vegetal", "Brócolis cozido", ["Brócolis"], 80, 80, 80, ["ramo médio", 20]],
  [70, "Abobrinha, italiana, cozida", "cozido", 15, 1.1, 3, 0.2, 1.6, [], "vegetal", "Abobrinha cozida", ["Abobrinha"], 80, 80, 80, ["colher de sopa cheia", 20]],
  [64, "Abóbora, cabotian, cozida", "cozido", 48, 1.4, 10.8, 0.7, 2.5, [], "vegetal", "Abóbora cozida", ["Abóbora"], 80, 80, 80, ["colher de sopa cheia", 25]],
  [142, "Pepino, cru", "cru", 10, 0.9, 2, 0, 1.1, [], "vegetal", "Pepino", ["Pepino"], 60, 60, 60, ["unidade média", 120]],
  [116, "Couve, manteiga, refogada", "cozido", 90, 1.7, 8.7, 6.6, 5.7, [], "vegetal", "Couve refogada", ["Couve"], 40, 40, 40, ["colher de sopa cheia", 20]],
  [120, "Espinafre, Nova Zelândia, refogado", "cozido", 67, 2.7, 4.2, 5.4, 2.5, [], "vegetal", "Espinafre refogado", ["Espinafre"], 40, 40, 40, ["colher de sopa cheia", 20]],
  [97, "Beterraba, cozida", "cozido", 32, 1.3, 7.2, 0.1, 1.9, [], "vegetal", "Beterraba cozida", ["Beterraba"], 60, 60, 60, ["colher de sopa cheia", 20]],
  [112, "Chuchu, cozido", "cozido", 19, 0.4, 4.8, 0, 1, [], "vegetal", "Chuchu cozido", ["Chuchu"], 80, 80, 80, ["colher de sopa cheia", 20]],
  [149, "Repolho, branco, cru", "cru", 17, 0.9, 3.9, 0.1, 1.9, [], "vegetal", "Repolho", ["Repolho"], 50, 50, 50, ["colher de sopa cheia", 10]],
  [95, "Berinjela, cozida", "cozido", 19, 0.7, 4.5, 0.1, 2.5, [], "vegetal", "Berinjela cozida", ["Berinjela"], 80, 80, 80, ["colher de sopa cheia", 20]],
  // Gordura de preparo
  [260, "Azeite, de oliva, extra virgem", "pronto", 884, 0, 0, 100, 0, [], "gordura", "Azeite de oliva", [], 5, 2, 15, ["colher de chá", 4]],
  // Café da manhã e lanches
  [53, "Pão, trigo, francês", "pronto", 300, 8, 58.6, 3.1, 2.3, ["gluten"], "pao", "Pão francês", ["Pão francês"], 50, 25, 100, ["unidade", 50]],
  [52, "Pão, trigo, forma, integral", "pronto", 253, 9.4, 49.9, 3.7, 6.9, ["gluten"], "pao", "Pão de forma integral", ["Pão integral"], 50, 25, 100, ["fatia", 25]],
  [7, "Aveia, flocos, crua", "cru", 394, 13.9, 66.6, 8.5, 9.1, ["aveia"], "pao", "Aveia em flocos", ["Aveia"], 30, 15, 80, ["colher de sopa", 15]],
  [488, "Ovo, de galinha, inteiro, cozido/10minutos", "cozido", 146, 13.3, 0.6, 9.5, 0, ["origem_animal", "ovo"], "proteina_leve", "Ovo cozido", ["Ovos"], 100, 50, 150, ["unidade", 50]],
  [461, "Queijo, minas, frescal", "pronto", 264, 17.4, 3.2, 20.2, 0, ["lactose", "leite", "origem_animal"], "proteina_leve", "Queijo minas frescal", ["Queijos"], 30, 15, 60, ["fatia média", 30]],
  [469, "Queijo, ricota", "pronto", 140, 12.6, 3.8, 8.1, 0, ["lactose", "leite", "origem_animal"], "proteina_leve", "Ricota", ["Queijos"], 50, 25, 100, ["colher de sopa", 25]],
  [449, "Iogurte, natural, desnatado", "pronto", 41, 3.8, 5.8, 0.3, 0, ["lactose", "leite", "origem_animal"], "proteina_leve", "Iogurte natural desnatado", ["Iogurte"], 170, 100, 340, ["pote", 170]],
  [584, "Soja, queijo (tofu)", "pronto", 64, 6.6, 2.1, 4, 0.8, ["soja"], "proteina_leve", "Tofu", ["Tofu/soja"], 100, 50, 200, ["fatia média", 50]],
  [582, "Soja, extrato solúvel, natural, fluido", "pronto", 39, 2.4, 4.3, 1.6, 0.4, ["soja"], "proteina_leve", "Bebida de soja", ["Tofu/soja"], 200, 100, 300, ["copo", 200]],
  // Frutas
  [182, "Banana, prata, crua", "cru", 98, 1.3, 26, 0.1, 2, [], "fruta", "Banana prata", ["Banana"], 80, 40, 160, ["unidade média", 55]],
  [222, "Maçã, Fuji, com casca, crua", "cru", 56, 0.3, 15.2, 0, 1.3, [], "fruta", "Maçã", ["Maçã"], 130, 65, 260, ["unidade média", 130]],
  [226, "Mamão, Papaia, cru", "cru", 40, 0.5, 10.4, 0.1, 1, [], "fruta", "Mamão papaia", ["Mamão"], 150, 75, 300, ["fatia média", 100]],
  [214, "Laranja, pêra, crua", "cru", 37, 1, 8.9, 0.1, 0.8, [], "fruta", "Laranja", ["Laranja"], 150, 75, 300, ["unidade média", 140]],
  [239, "Morango, cru", "cru", 30, 0.9, 6.8, 0.3, 1.7, [], "fruta", "Morango", ["Morango"], 150, 75, 300, ["unidade", 12]],
  [256, "Uva, Itália, crua", "cru", 53, 0.7, 13.6, 0.2, 0.9, [], "fruta", "Uva", ["Uva"], 100, 50, 200, ["unidade", 8]],
  [164, "Abacaxi, cru", "cru", 48, 0.9, 12.3, 0.1, 1, [], "fruta", "Abacaxi", ["Abacaxi"], 120, 60, 240, ["fatia média", 75]],
  [235, "Melancia, crua", "cru", 33, 0.9, 8.1, 0, 0.1, [], "fruta", "Melancia", ["Melancia"], 200, 100, 400, ["fatia média", 200]],
  [231, "Manga, Tommy Atkins, crua", "cru", 51, 0.9, 12.8, 0.2, 2.1, [], "fruta", "Manga", ["Manga"], 120, 60, 240, ["fatia grande", 110]],
  [243, "Pêra, Williams, crua", "cru", 53, 0.6, 14, 0.1, 3, [], "fruta", "Pera", ["Pera"], 130, 65, 260, ["unidade média", 130]],
  [207, "Kiwi, cru", "cru", 51, 1.3, 11.5, 0.6, 2.7, [], "fruta", "Kiwi", ["Kiwi"], 150, 75, 225, ["unidade", 75]],
  [163, "Abacate, cru", "cru", 96, 1.2, 6, 8.4, 6.3, [], "fruta", "Abacate", ["Abacate"], 60, 30, 120, ["colher de sopa cheia", 30]],
  // Oleaginosas
  [589, "Castanha-do-Brasil, crua", "cru", 643, 14.5, 15.1, 63.5, 7.9, ["castanhas"], "oleaginosa", "Castanha-do-pará", [], 10, 4, 20, ["unidade", 4]],
  [557, "Amendoim, grão, cru", "cru", 544, 27.2, 20.3, 43.9, 8, ["amendoim"], "oleaginosa", "Amendoim", [], 15, 8, 30, ["colher de sopa", 15]],
];

/** Whey: valores médios de rótulo de whey concentrado. Trocar pelo rótulo do usuário quando houver. */
export const WHEY_ID = "rotulo-whey";
const WHEY: ItemCatalogo = {
  alimento: {
    id: WHEY_ID,
    nome: "Whey protein concentrado (rótulo médio)",
    estado: "pronto",
    fonte: "rotulo",
    por100g: { kcal: 400, proteinaG: 75, carboidratoG: 10, gorduraG: 6, fibraG: 0 },
    tags: ["whey", "lactose", "leite", "origem_animal"],
  },
  categoria: "proteina_leve",
  nome: "Whey protein",
  preferencias: [],
  gramasBase: 30,
  min: 15,
  max: 40,
  medida: { nome: "scoop", gramas: 30 },
};

export const CATALOGO: ItemCatalogo[] = [
  ...LINHAS.map(([id, nomeTaco, estado, kcal, p, c, g, f, tags, categoria, nome, preferencias, gramasBase, min, max, medida]) => ({
    alimento: {
      id: String(id),
      nome: nomeTaco,
      estado,
      fonte: "TACO" as const,
      por100g: { kcal, proteinaG: p, carboidratoG: c, gorduraG: g, fibraG: f },
      tags,
    },
    categoria,
    nome,
    preferencias,
    gramasBase,
    min,
    max,
    medida: { nome: medida[0], gramas: medida[1] },
  })),
  WHEY,
];

/** Base de alimentos no formato do validador (um registro por id). */
export function baseDoCatalogo(): Map<string, Alimento> {
  const m = new Map<string, Alimento>();
  for (const i of CATALOGO) m.set(i.alimento.id, i.alimento);
  return m;
}

/** Nome curto e medida caseira de um alimento do plano. */
export function infoItem(id: string): { nome: string; medida: { nome: string; gramas: number } } | null {
  const i = CATALOGO.find((x) => x.alimento.id === id);
  return i ? { nome: i.nome, medida: i.medida } : null;
}

/** "≈ 1½ filé médio" a partir das gramas (arredonda para meia medida). */
export function textoMedida(gramas: number, medida: { nome: string; gramas: number }): string {
  const n = Math.round((gramas / medida.gramas) * 2) / 2;
  if (n < 0.5) return `menos de ½ ${medida.nome}`;
  const inteiro = Math.floor(n);
  const meio = n - inteiro === 0.5;
  const qtd = inteiro === 0 ? "½" : `${inteiro}${meio ? "½" : ""}`;
  return `≈ ${qtd} ${medida.nome}`;
}
