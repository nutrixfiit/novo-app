// Textos e cálculos de apoio do painel do plano (sem dependências de servidor).

import { CATALOGO, type Categoria } from "@/lib/gerador/catalogo";
import { macrosDe, type DiaSalvo } from "@/lib/gerador/substituir";

export const ABREV_DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export const NOMES_DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

export const fmt = (n: number, casas = 0) => n.toLocaleString("pt-BR", { maximumFractionDigits: casas, minimumFractionDigits: 0 });

export function nomeAlimento(id: string): string {
  return CATALOGO.find((i) => i.alimento.id === id)?.nome ?? id;
}

export function categoriaDe(id: string): Categoria | undefined {
  return CATALOGO.find((i) => i.alimento.id === id)?.categoria;
}

/** Dicas para o objetivo escolhido no questionário. */
export const DICAS_OBJETIVO: Record<string, string[]> = {
  emagrecimento: [
    "Comece o almoço e o jantar pela salada: dá saciedade com poucas calorias.",
    "Pese os alimentos nas duas primeiras semanas. Depois o olho aprende as porções.",
    "Fome fora de hora? Água, café sem açúcar ou chá ajudam até a próxima refeição.",
    "Resultado vem da média da semana, não de um dia perfeito.",
  ],
  perda_gordura_preservando_massa: [
    "Não pule a proteína de nenhuma refeição: é ela que protege seus músculos.",
    "Treino de força + proteína do plano = perda de gordura sem perder massa.",
    "Durma bem: sono ruim aumenta a fome e atrapalha a recuperação.",
    "Acompanhe medidas (cintura, quadril), não só a balança.",
  ],
  ganho_massa: [
    "Não pule refeições: no ganho de massa, constância é tudo.",
    "Se estiver difícil comer tudo, deixe os líquidos (sucos, leite) para depois do prato.",
    "Faça a refeição com mais carboidrato perto do treino.",
    "Ganhar de 0,25 a 0,5 kg por semana é o ritmo ideal.",
  ],
  hipertrofia_controle_gordura: [
    "Proteína distribuída no dia rende mais do que tudo numa refeição só.",
    "Mantenha o carboidrato perto do treino e as gorduras longe dele.",
    "Pese-se sempre no mesmo horário e olhe a média da semana.",
    "Treino progressivo é o que transforma o plano em músculo.",
  ],
  manutencao: [
    "Mantenha os horários parecidos todos os dias: o corpo agradece.",
    "Use as duas opções de cada refeição para variar sem sair da meta.",
    "Um dia acima do plano não estraga nada: volte na refeição seguinte.",
  ],
  reeducacao_alimentar: [
    "Uma mudança por semana: primeiro os horários, depois as porções.",
    "Cozinhe em maior quantidade e congele em porções: facilita a semana.",
    "Prefira temperos naturais (alho, cebola, ervas) e reduza o sal aos poucos.",
    "Comer devagar, sem tela, ajuda a perceber a saciedade.",
  ],
  qualidade_alimentar: [
    "Varie as cores do prato: cada cor traz nutrientes diferentes.",
    "Troque industrializados por comida de verdade, um item por vez.",
    "Frutas inteiras saciam mais que suco.",
    "Leia os rótulos: poucos ingredientes costuma ser melhor.",
  ],
};

export const DICAS_GERAIS = [
  "Verduras e legumes podem ser comidos à vontade, além da porção indicada.",
  "O peso vale para o alimento pronto (cozido ou assado), salvo quando indicado cru.",
  "Use o azeite indicado no preparo ou por cima: ele já está nas contas.",
  "Não tem um alimento em casa? Toque em Trocar: a quantidade se ajusta sozinha.",
];

const GRUPOS_COMPRAS: { titulo: string; cats: Categoria[] }[] = [
  { titulo: "Carnes, peixes e ovos", cats: ["proteina"] },
  { titulo: "Arroz, tubérculos e grãos", cats: ["carboidrato", "leguminosa"] },
  { titulo: "Pães e cereais", cats: ["pao"] },
  { titulo: "Laticínios e proteínas do café", cats: ["proteina_leve"] },
  { titulo: "Frutas", cats: ["fruta"] },
  { titulo: "Verduras e legumes", cats: ["vegetal"] },
  { titulo: "Azeite e oleaginosas", cats: ["gordura", "oleaginosa"] },
];

export interface ItemCompra {
  id: string;
  nome: string;
  gramas: number;
  medida: string;
}

/** Soma o que a pessoa vai comer na semana com as opções escolhidas em cada refeição. */
export function listaDeCompras(dias: DiaSalvo[], escolha: (dia: number, refeicao: number) => number): { titulo: string; itens: ItemCompra[] }[] {
  const total = new Map<string, number>();
  const cat = new Map<string, Categoria>();
  for (const d of dias)
    d.refeicoes.forEach((r, ri) => {
      if (r.livre) return;
      const op = r.opcoes[escolha(d.dia, ri)] ?? r.opcoes[0];
      for (const it of op?.itens ?? []) {
        total.set(it.alimentoId, (total.get(it.alimentoId) ?? 0) + it.gramas);
        const principal = /almo|jant/i.test(r.nome);
        const c = CATALOGO.filter((x) => x.alimento.id === it.alimentoId);
        const escolhida = c.find((x) => ["proteina", "carboidrato", "leguminosa", "vegetal", "gordura"].includes(x.categoria) === principal) ?? c[0];
        if (escolhida && !cat.has(it.alimentoId)) cat.set(it.alimentoId, escolhida.categoria);
      }
    });
  return GRUPOS_COMPRAS.map((g) => ({
    titulo: g.titulo,
    itens: [...total.entries()]
      .filter(([id]) => g.cats.includes(cat.get(id)!))
      .map(([id, gramas]) => {
        const info = CATALOGO.find((x) => x.alimento.id === id)!;
        const unidades = gramas / info.medida.gramas;
        const unidadeContavel = /unidade|fatia|pote|lata|filé|posta|scoop|copo/.test(info.medida.nome);
        return {
          id,
          nome: info.nome,
          gramas,
          medida: unidadeContavel ? `≈ ${fmt(Math.ceil(unidades))} × ${info.medida.nome}` : "",
        };
      })
      .sort((a, b) => b.gramas - a.gramas),
  })).filter((g) => g.itens.length);
}

export function textoPeso(g: number): string {
  return g >= 1000 ? `${fmt(g / 1000, 1)} kg` : `${fmt(g)} g`;
}

export function kcalItem(id: string, gramas: number) {
  return macrosDe(id, gramas);
}

/** Horários sugeridos a partir de quando a pessoa acorda e dorme. */
export function horariosSugeridos(acorda: string | undefined, dorme: string | undefined, n: number): string[] {
  const min = (s: string | undefined, padrao: number) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(s ?? "");
    return m ? Number(m[1]) * 60 + Number(m[2]) : padrao;
  };
  const ini = min(acorda, 7 * 60) + 30;
  let fim = min(dorme, 23 * 60) - (n >= 6 ? 60 : 120);
  if (fim <= ini) fim += 24 * 60;
  return Array.from({ length: n }, (_, k) => {
    const t = Math.round((ini + ((fim - ini) * k) / Math.max(1, n - 1)) / 15) * 15;
    const h = Math.floor(t / 60) % 24;
    return `${String(h).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  });
}

export function normalizarBusca(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
