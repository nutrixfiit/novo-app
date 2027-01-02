// Dados das demonstrações da página. Nada aqui é digitado à mão quando pode ser calculado:
// metas, gramas, medidas e trocas saem do mesmo motor que monta os planos dos assinantes.
// A pessoa do exemplo é fictícia e a página sempre diz que é uma demonstração.

import { calcularMetas } from "@/lib/nutrix/energia";
import { ajustarOpcao } from "@/lib/nutrix/ajuste";
import type { ItemRefeicao, Macros } from "@/lib/nutrix/types";
import { baseDoCatalogo, CATALOGO, textoMedida } from "@/lib/gerador/catalogo";
import { modoDePreparo } from "@/lib/gerador/preparo";
import { arredondar, itemNaRefeicao, macrosDe, substitutosPara, totalItens, trocarItem } from "@/lib/gerador/substituir";

const PESSOA = { idade: 34, sexo: "feminino", pesoKg: 74, alturaCm: 166 } as const;

export interface ItemDemo {
  nome: string;
  gramas: number;
  medida: string;
  kcal: number;
}
export interface OpcaoDemo {
  itens: ItemDemo[];
  total: Macros;
  minutos: number;
  passos: string[];
}
export interface RefeicaoDemo {
  id: string;
  nome: string;
  hora: string;
  foto: string;
  alt: string;
  opcoes: [OpcaoDemo, OpcaoDemo];
}
export interface TrocaDemo {
  de: string;
  deGramas: number;
  refeicao: string;
  opcoes: { nome: string; gramas: number; medida: string; total: Macros }[];
  antes: Macros;
}

const RECEITA: { id: string; nome: string; hora: string; foto: string; alt: string; fatia: number; a: [number, number][]; b: [number, number][] }[] = [
  { id: "cafe", nome: "Café da manhã", hora: "07:30", foto: "cafe", alt: "Torrada integral com ovo cozido, abacate e folhas em prato escuro", fatia: 0.25, a: [[52, 50], [488, 100], [163, 60], [226, 150]], b: [[53, 50], [461, 30], [488, 50], [182, 80]] },
  { id: "almoco", nome: "Almoço", hora: "12:30", foto: "almoco", alt: "Peito de frango grelhado com cenoura e legumes", fatia: 0.33, a: [[3, 120], [561, 86], [410, 120], [110, 50], [95, 80], [260, 5]], b: [[91, 200], [577, 90], [377, 110], [116, 40], [157, 60], [260, 5]] },
  { id: "lanche", nome: "Lanche", hora: "16:00", foto: "lanche", alt: "Potes de iogurte com morangos", fatia: 0.14, a: [[449, 170], [239, 150], [7, 30]], b: [[52, 25], [469, 50], [222, 130]] },
  { id: "jantar", nome: "Jantar", hora: "19:30", foto: "jantar", alt: "Salmão grelhado sobre legumes em prato preto", fatia: 0.28, a: [[317, 110], [88, 150], [120, 40], [110, 50]], b: [[1, 120], [301, 140], [100, 80], [64, 80], [260, 8]] },
];

const base = baseDoCatalogo();

/** "≈ 3 fatia média" → "≈ 3 fatias médias" (a parte depois de "de" não muda: "colheres de sopa cheias"). */
function plural(medida: string): string {
  const m = medida.match(/^≈ (\d+)(½?) (.+)$/);
  if (!m || Number(m[1]) < 2) return medida;
  const palavras = m[3]!.split(" ");
  return `≈ ${m[1]}${m[2]} ${palavras.map((w, i) => (w === "de" || palavras[i - 1] === "de" ? w : w.endsWith("r") ? `${w}es` : `${w}s`)).join(" ")}`;
}
const medidaDe = (g: number, m: { nome: string; gramas: number }) => plural(textoMedida(g, m));

function detalhar(itens: ItemRefeicao[], refeicao: string): OpcaoDemo {
  const p = modoDePreparo(itens, refeicao);
  return {
    itens: itens.map((it) => {
      const c = itemNaRefeicao(it.alimentoId, refeicao)!;
      return { nome: c.nome, gramas: it.gramas, medida: medidaDe(it.gramas, c.medida), kcal: Math.round(macrosDe(it.alimentoId, it.gramas).kcal) };
    }),
    total: arredondar(totalItens(itens)),
    minutos: p.minutos,
    passos: p.passos,
  };
}

export function montarDemo() {
  const metas = calcularMetas(PESSOA, "moderadamente_ativo", "emagrecimento");
  const itensDe = new Map<string, ItemRefeicao[]>();
  const refeicoes: RefeicaoDemo[] = RECEITA.map((r) => {
    const fatia = { kcal: metas.kcal * r.fatia, proteinaG: metas.proteinaG * r.fatia, carboidratoG: metas.carboidratoG * r.fatia, gorduraG: metas.gorduraG * r.fatia };
    const ajustar = (l: [number, number][]) => ajustarOpcao({ itens: l.map(([id, g]) => ({ alimentoId: String(id), gramas: g })) }, fatia, base, { fatorMin: 0.5, fatorMax: 1.7 }).opcao.itens.map((x) => ({ ...x, gramas: x.gramas < 20 ? Math.round(x.gramas) : Math.round(x.gramas / 5) * 5 }));
    const a = ajustar(r.a);
    itensDe.set(r.id, a);
    return { id: r.id, nome: r.nome, hora: r.hora, foto: `/landing/${r.foto}`, alt: r.alt, opcoes: [detalhar(a, r.nome), detalhar(ajustar(r.b), r.nome)] };
  });

  // Troca: "não tenho frango hoje", calculada pela mesma função do painel.
  const almoco = itensDe.get("almoco")!;
  const i = almoco.findIndex((x) => x.alimentoId === "410");
  const permitidos = new Set(CATALOGO.map((c) => c.alimento.id));
  const troca: TrocaDemo = {
    de: "Peito de frango grelhado",
    deGramas: almoco[i]!.gramas,
    refeicao: "Almoço",
    antes: arredondar(totalItens(almoco)),
    opcoes: substitutosPara("410", "Almoço", almoco.map((x) => x.alimentoId), permitidos)
      .filter((c) => ["301", "377", "277", "432"].includes(c.alimento.id))
      .slice(0, 3)
      .map((c) => {
        const nova = trocarItem(almoco, i, c.alimento.id, "Almoço");
        return { nome: c.nome, gramas: nova[i]!.gramas, medida: medidaDe(nova[i]!.gramas, c.medida), total: arredondar(totalItens(nova)) };
      }),
  };

  const p = Math.round(((metas.proteinaG * 4) / metas.kcal) * 100);
  const c = Math.round(((metas.carboidratoG * 4) / metas.kcal) * 100);
  return {
    metas: {
      tmb: Math.round(metas.tmb),
      get: Math.round(metas.get),
      kcal: metas.kcal,
      ajustePct: Math.round(metas.ajusteCaloricoPct * 100),
      proteinaG: metas.proteinaG,
      carboidratoG: metas.carboidratoG,
      gorduraG: metas.gorduraG,
      aguaMl: metas.aguaMl,
      pct: { p, c, g: 100 - p - c },
    },
    refeicoes,
    troca,
  };
}

export type Demo = ReturnType<typeof montarDemo>;
