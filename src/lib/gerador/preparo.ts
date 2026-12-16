// Modo de preparo e marmita da semana.
// Tudo é montado pelo código a partir dos alimentos e das gramas do plano (já com as trocas),
// sem IA: cada alimento tem um jeito simples de preparar e um fator de rendimento (pronto ÷ cru).

import type { ItemRefeicao } from "@/lib/nutrix/types";
import { CATALOGO, textoMedida } from "./catalogo";
import { ehRefeicaoPrincipal, type DiaSalvo } from "./substituir";

type Grupo = "leguminosa" | "grao" | "tuberculo" | "proteina" | "legume";

interface Receita {
  /** Ordem do passo dentro da refeição: o que demora mais vem primeiro. */
  ordem: number;
  /** Minutos para preparar só esta porção (0 = já está pronto). */
  minutos: number;
  /** Passo para uma refeição. g = gramas prontas do plano, cru = gramas cruas aproximadas, junto = ids da mesma refeição. */
  passo: (g: number, cru: number, junto: Set<string>) => string;
  /** Pode ser feito em lote no domingo. */
  lote?: {
    grupo: Grupo;
    /** Rendimento: gramas prontas ÷ gramas cruas. */
    fator: number;
    /** Nome do estado cru na compra: "cru", "seco"... */
    cruComo: string;
    /** Passo do preparo em lote. cru e pronto já somados da semana. */
    passo: (cru: number, pronto: number) => string;
    /** Aguenta freezer sem estragar a textura. */
    congela: boolean;
  };
}

const r10 = (n: number) => Math.max(10, Math.round(n / 10) * 10);
const peso = (g: number) => (g >= 1000 ? `${(Math.round(g / 100) / 10).toLocaleString("pt-BR")} kg` : `${Math.round(g)} g`);
const unid = (g: number, porUn: number, nome: string, plural = nome + "s") => {
  const n = Math.max(1, Math.round(g / porUn));
  return `${n} ${n === 1 ? nome : plural}`;
};

const grao = (nome: string, agua: string, min: number) => ({
  ordem: 2,
  minutos: min,
  passo: (g: number, cru: number) =>
    `Arroz: lave ${r10(cru)} g de ${nome} cru, junte alho picado, sal e ${agua} de água e cozinhe tampado em fogo baixo por ${min} min (rende ${g} g). Se fez a marmita, só aqueça.`,
});

const leguminosa = (nome: string, molho: boolean) => ({
  ordem: 1,
  minutos: 5,
  passo: (g: number) =>
    `${nome[0]!.toUpperCase() + nome.slice(1)}: aqueça ${g} g de ${nome} já cozido (o da marmita ou congelado em porções). Feito na hora, ${
      molho ? "deixe de molho na véspera e " : ""
    }cozinhe na panela de pressão por ${molho ? 25 : 15} min.`,
});

const RECEITAS: Record<string, Receita> = {
  // Proteínas
  "410": {
    ordem: 3,
    minutos: 15,
    passo: (g, cru) => `Frango: tempere ${r10(cru)} g de peito cru com alho, limão e sal. Grelhe em frigideira quente, 5 a 6 min de cada lado, até não ficar rosado por dentro (rende ${g} g).`,
    lote: { grupo: "proteina", fator: 0.7, cruComo: "cru", congela: true, passo: (cru) => `Tempere ${peso(cru)} de peito de frango com alho, limão e sal e asse a 200 °C por 25 a 30 min, virando na metade. Desfie ou fatie depois de amornar.` },
  },
  "377": {
    ordem: 3,
    minutos: 10,
    passo: (g, cru) => `Bife: tempere ${r10(cru)} g de patinho com sal e alho e grelhe em frigideira bem quente, 3 a 4 min de cada lado (rende ${g} g).`,
    lote: { grupo: "proteina", fator: 0.65, cruComo: "cru", congela: true, passo: (cru) => `Grelhe ${peso(cru)} de bifes de patinho em frigideira bem quente, poucos por vez, 3 a 4 min de cada lado. Fatie em tiras.` },
  },
  "326": {
    ordem: 3,
    minutos: 15,
    passo: (g, cru) => `Carne moída: refogue alho e cebola, junte ${r10(cru)} g de acém moído e mexa até soltar e dourar, uns 10 min. Tempere com sal e cheiro-verde (rende ${g} g).`,
    lote: { grupo: "proteina", fator: 0.75, cruComo: "cru", congela: true, passo: (cru) => `Refogue alho e cebola numa panela grande, junte ${peso(cru)} de carne moída e mexa até soltar e dourar, uns 15 min. Acerte o sal.` },
  },
  "432": {
    ordem: 3,
    minutos: 35,
    passo: (g, cru) => `Lombo: tempere ${r10(cru)} g com alho, limão e ervas e asse a 200 °C por 30 a 35 min (rende ${g} g).`,
    lote: { grupo: "proteina", fator: 0.7, cruComo: "cru", congela: true, passo: (cru) => `Tempere ${peso(cru)} de lombo suíno com alho, limão e ervas e asse coberto com papel-alumínio a 200 °C por 40 min. Tire o papel e doure mais 15 min. Fatie frio.` },
  },
  "301": {
    ordem: 3,
    minutos: 20,
    passo: (g, cru) => `Peixe: tempere ${r10(cru)} g de filé de merluza com sal, limão e alho e asse a 200 °C por 15 a 20 min (rende ${g} g).`,
    lote: { grupo: "proteina", fator: 0.8, cruComo: "cru", congela: true, passo: (cru) => `Tempere ${peso(cru)} de filé de merluza com sal, limão e alho e asse em assadeira a 200 °C por 15 a 20 min, até a carne soltar em lascas.` },
  },
  "317": {
    ordem: 3,
    minutos: 12,
    passo: (g, cru) => `Salmão: tempere ${r10(cru)} g com sal e limão e grelhe com a pele virada para baixo, 4 min de cada lado (rende ${g} g).`,
    lote: { grupo: "proteina", fator: 0.8, cruComo: "cru", congela: true, passo: (cru) => `Tempere ${peso(cru)} de salmão com sal e limão e asse a 200 °C por 15 min.` },
  },
  "277": { ordem: 5, minutos: 2, passo: (g) => `Atum: abra a lata, escorra bem o óleo e separe ${g} g.` },
  "284": {
    ordem: 3,
    minutos: 8,
    passo: (g, cru) => `Camarão: refogue ${r10(cru)} g de camarão limpo com alho por 3 a 4 min, até ficar rosado (rende ${g} g). Não passe do ponto para não endurecer.`,
    lote: { grupo: "proteina", fator: 0.85, cruComo: "limpo", congela: true, passo: (cru) => `Refogue ${peso(cru)} de camarão limpo com alho, em levas, 3 a 4 min cada, até ficar rosado.` },
  },
  "488": {
    ordem: 2,
    minutos: 12,
    passo: (g) => `Ovos: cozinhe ${unid(g, 50, "ovo")} em água fervente por 10 min e passe para água fria antes de descascar.`,
    lote: { grupo: "proteina", fator: 1, cruComo: "unidade", congela: false, passo: (_c, pronto) => `Cozinhe ${unid(pronto, 50, "ovo")} por 10 min e esfrie em água fria. Guarde com casca na geladeira (duram até 5 dias).` },
  },
  "584": {
    ordem: 3,
    minutos: 10,
    passo: (g) => `Tofu: seque ${g} g com papel-toalha, corte em cubos e doure na frigideira com shoyu e alho, 8 min.`,
    lote: { grupo: "proteina", fator: 1, cruComo: "pronto", congela: false, passo: (cru) => `Seque ${peso(cru)} de tofu, corte em cubos e doure na frigideira com shoyu e alho.` },
  },
  // Carboidratos
  "3": { ...grao("arroz branco", "o dobro", 15), lote: { grupo: "grao", fator: 2.5, cruComo: "cru", congela: true, passo: (cru, pronto) => `Cozinhe ${peso(cru)} de arroz branco cru (rende cerca de ${peso(pronto)}): junte alho picado, sal e o dobro de água e deixe 15 min tampado em fogo baixo.` } },
  "1": { ...grao("arroz integral", "o triplo", 35), lote: { grupo: "grao", fator: 2.4, cruComo: "cru", congela: true, passo: (cru, pronto) => `Cozinhe ${peso(cru)} de arroz integral cru (rende cerca de ${peso(pronto)}) com o triplo de água, 35 a 40 min tampado. Na pressão: 15 min.` } },
  "91": {
    ordem: 2,
    minutos: 20,
    passo: (g) => `Batata: descasque ${g} g, corte em cubos e cozinhe em água com sal por 15 a 20 min, até o garfo entrar fácil.`,
    lote: { grupo: "tuberculo", fator: 1, cruComo: "descascada", congela: false, passo: (cru) => `Descasque ${peso(cru)} de batata, corte em cubos e cozinhe em água com sal por 15 min. Escorra bem.` },
  },
  "88": {
    ordem: 2,
    minutos: 25,
    passo: (g) => `Batata-doce: cozinhe ${g} g em cubos por 15 a 20 min, ou asse em rodelas a 200 °C por 25 min.`,
    lote: { grupo: "tuberculo", fator: 1, cruComo: "descascada", congela: true, passo: (cru) => `Corte ${peso(cru)} de batata-doce em rodelas ou cubos e asse a 200 °C por 25 a 30 min (ou cozinhe por 15 min).` },
  },
  "129": {
    ordem: 2,
    minutos: 25,
    passo: (g) => `Mandioca: cozinhe ${g} g na panela de pressão por 15 min, até ficar macia.`,
    lote: { grupo: "tuberculo", fator: 1, cruComo: "descascada", congela: true, passo: (cru) => `Cozinhe ${peso(cru)} de mandioca descascada na panela de pressão por 15 a 20 min.` },
  },
  "45": { ordem: 5, minutos: 1, passo: (g) => `Milho: escorra a lata e separe ${g} g.` },
  // Leguminosas
  "561": { ...leguminosa("feijão carioca", true), lote: { grupo: "leguminosa", fator: 2.4, cruComo: "seco", congela: true, passo: (cru, pronto) => `Feijão carioca: deixe ${peso(cru)} de feijão seco de molho desde sábado à noite. No domingo, troque a água e cozinhe na pressão por 25 min (rende cerca de ${peso(pronto)}). Tempere com alho refogado.` } },
  "567": { ...leguminosa("feijão preto", true), lote: { grupo: "leguminosa", fator: 2.4, cruComo: "seco", congela: true, passo: (cru, pronto) => `Feijão preto: deixe ${peso(cru)} de feijão seco de molho desde sábado à noite. No domingo, troque a água e cozinhe na pressão por 30 min (rende cerca de ${peso(pronto)}). Tempere com alho refogado.` } },
  "577": { ...leguminosa("lentilha", false), lote: { grupo: "leguminosa", fator: 2.5, cruComo: "seca", congela: true, passo: (cru, pronto) => `Lentilha: cozinhe ${peso(cru)} de lentilha seca (não precisa de molho) em panela comum por 20 min (rende cerca de ${peso(pronto)}). Tempere com alho e cebola.` } },
  // Vegetais
  "78": { ordem: 6, minutos: 3, passo: (g) => `Salada: lave ${g} g de alface folha por folha e seque bem.` },
  "157": { ordem: 6, minutos: 2, passo: (g) => `Tomate: lave e corte ${g} g em rodelas ou cubos.` },
  "110": { ordem: 6, minutos: 3, passo: (g) => `Cenoura: rale ${g} g na hora para não escurecer.` },
  "142": { ordem: 6, minutos: 2, passo: (g) => `Pepino: lave e fatie ${g} g.` },
  "149": { ordem: 6, minutos: 3, passo: (g) => `Repolho: fatie ${g} g bem fininho e tempere com limão.` },
  "100": {
    ordem: 4,
    minutos: 8,
    passo: (g) => `Brócolis: cozinhe ${g} g no vapor por 5 a 6 min, até ficar verde vivo e ainda firme.`,
    lote: { grupo: "legume", fator: 1, cruComo: "cru", congela: true, passo: (cru) => `Separe ${peso(cru)} de brócolis em ramos e cozinhe no vapor por 4 min. Passe em água gelada para manter a cor.` },
  },
  "70": {
    ordem: 4,
    minutos: 8,
    passo: (g) => `Abobrinha: corte ${g} g em meia-lua e refogue com alho por 5 min.`,
    lote: { grupo: "legume", fator: 0.9, cruComo: "crua", congela: false, passo: (cru) => `Corte ${peso(cru)} de abobrinha em meia-lua e refogue com alho por 5 min, sem deixar amolecer demais.` },
  },
  "64": {
    ordem: 4,
    minutos: 15,
    passo: (g) => `Abóbora: cozinhe ${g} g em cubos no vapor por 10 a 12 min.`,
    lote: { grupo: "legume", fator: 1, cruComo: "descascada", congela: true, passo: (cru) => `Corte ${peso(cru)} de abóbora em cubos e cozinhe no vapor por 10 min, ou asse a 200 °C por 25 min.` },
  },
  "116": {
    ordem: 4,
    minutos: 5,
    passo: (g, cru) => `Couve: fatie ${r10(cru)} g bem fininho e refogue com alho por 2 min (rende ${g} g).`,
    lote: { grupo: "legume", fator: 0.85, cruComo: "crua", congela: false, passo: (cru) => `Lave e fatie ${peso(cru)} de couve bem fininho. Guarde crua num pote com papel-toalha e refogue na hora (2 min): refogada com antecedência ela escurece.` },
  },
  "120": {
    ordem: 4,
    minutos: 5,
    passo: (g, cru) => `Espinafre: refogue ${r10(cru)} g com alho por 2 a 3 min, até murchar (rende ${g} g).`,
    lote: { grupo: "legume", fator: 0.7, cruComo: "cru", congela: true, passo: (cru) => `Refogue ${peso(cru)} de espinafre com alho até murchar, em levas.` },
  },
  "97": {
    ordem: 4,
    minutos: 30,
    passo: (g) => `Beterraba: cozinhe ${g} g com casca na pressão por 15 min, descasque e corte em cubos.`,
    lote: { grupo: "legume", fator: 1, cruComo: "crua", congela: false, passo: (cru) => `Cozinhe ${peso(cru)} de beterraba com casca na pressão por 15 min. Descasque, corte em cubos e guarde num pote separado (ela tinge o resto).` },
  },
  "112": {
    ordem: 4,
    minutos: 12,
    passo: (g) => `Chuchu: descasque ${g} g, corte em cubos e cozinhe no vapor por 8 a 10 min.`,
    lote: { grupo: "legume", fator: 1, cruComo: "descascado", congela: false, passo: (cru) => `Descasque ${peso(cru)} de chuchu, corte em cubos e cozinhe no vapor por 8 min.` },
  },
  "95": {
    ordem: 4,
    minutos: 12,
    passo: (g) => `Berinjela: corte ${g} g em cubos e refogue com alho e orégano por 8 a 10 min.`,
    lote: { grupo: "legume", fator: 0.9, cruComo: "crua", congela: true, passo: (cru) => `Corte ${peso(cru)} de berinjela em cubos e asse a 200 °C com orégano por 20 min.` },
  },
  "260": { ordem: 7, minutos: 0, passo: (g) => `Azeite: regue ${g} g (${textoMedida(g, { nome: "colher de chá", gramas: 4 })}) por cima na hora de comer. Ele já está nas contas.` },
  // Café da manhã e lanches
  "53": { ordem: 5, minutos: 2, passo: (g) => `Pão: abra ${unid(g, 50, "pão francês", "pães franceses")} e, se quiser, aqueça na frigideira sem gordura.` },
  "52": { ordem: 5, minutos: 2, passo: (g) => `Pão: toste ${unid(g, 25, "fatia")} de pão integral na frigideira ou torradeira.` },
  "7": {
    ordem: 5,
    minutos: 2,
    passo: (g, _c, junto) =>
      `Aveia: ${g} g (${textoMedida(g, { nome: "colher de sopa", gramas: 15 })}). ${
        junto.has("449") ? "Misture ao iogurte." : "Faça um mingau rápido com um pouco de água e canela, 1 a 2 min no micro-ondas, ou polvilhe sobre a fruta."
      }`,
  },
  "461": { ordem: 5, minutos: 1, passo: (g) => `Queijo: fatie ${g} g de queijo minas.` },
  "469": {
    ordem: 5,
    minutos: 1,
    passo: (g, _c, junto) =>
      junto.has("53") || junto.has("52")
        ? `Ricota: amasse ${g} g com uma pitada de sal e ervas e use como pasta no pão.`
        : `Ricota: amasse ${g} g com canela e misture ao resto da tigela, ou coma com uma pitada de sal e ervas.`,
  },
  "449": { ordem: 5, minutos: 1, passo: (g) => `Iogurte: coloque ${g} g de iogurte natural numa tigela.` },
  "582": { ordem: 5, minutos: 1, passo: (g) => `Bebida de soja: sirva ${g} ml gelada ou use para bater o whey.` },
  "rotulo-whey": { ordem: 5, minutos: 2, passo: (g) => `Whey: bata ${g} g com 200 ml de água gelada (ou bebida indicada) na coqueteleira.` },
  "589": { ordem: 6, minutos: 0, passo: (g) => `Castanha-do-pará: separe ${unid(g, 4, "unidade")}.` },
  "557": { ordem: 6, minutos: 0, passo: (g) => `Amendoim: separe ${g} g (${textoMedida(g, { nome: "colher de sopa", gramas: 15 })}), cru ou torrado sem sal.` },
};

const FRUTA = (nome: string): Receita => ({ ordem: 6, minutos: 2, passo: (g) => `${nome}: lave e corte ${g} g na hora de comer.` });
for (const i of CATALOGO) if (i.categoria === "fruta" && !RECEITAS[i.alimento.id]) RECEITAS[i.alimento.id] = FRUTA(i.nome);
RECEITAS["182"] = { ordem: 6, minutos: 1, passo: (g, _c, junto) => `Banana: descasque e fatie ${g} g${junto.has("449") || junto.has("7") ? " por cima" : ""}.` };
RECEITAS["163"] = { ordem: 6, minutos: 1, passo: (g) => `Abacate: amasse ${g} g com limão. Fica ótimo no pão ou com cacau.` };

export interface ModoPreparo {
  minutos: number;
  passos: string[];
  /** Tempo só para aquecer quando os alimentos quentes vêm da marmita (almoço e jantar). */
  minutosComMarmita?: number;
}

function nomeCurto(id: string) {
  return CATALOGO.find((i) => i.alimento.id === id)?.nome ?? id;
}

/** Passo a passo de uma opção de refeição, na ordem certa (o que demora mais primeiro). */
export function modoDePreparo(itens: ItemRefeicao[], nomeRefeicao: string): ModoPreparo {
  const comReceita = itens
    .map((it) => ({ it, r: RECEITAS[it.alimentoId] }))
    .sort((a, b) => (a.r?.ordem ?? 9) - (b.r?.ordem ?? 9));
  const junto = new Set(itens.map((i) => i.alimentoId));
  const passos = comReceita.map(({ it, r }) => {
    if (!r) return `${nomeCurto(it.alimentoId)}: separe ${it.gramas} g.`;
    const cru = r.lote && r.lote.fator !== 1 ? it.gramas / r.lote.fator : it.gramas;
    return r.passo(it.gramas, cru, junto);
  });

  const principal = ehRefeicaoPrincipal(nomeRefeicao);
  const tempos = comReceita.map(({ r }) => r?.minutos ?? 1);
  const cozinha = tempos.filter((t) => t >= 5);
  // Panelas em paralelo: vale o preparo mais longo, mais a montagem.
  const minutos = Math.max(2, cozinha.length ? Math.max(...cozinha) + 5 : tempos.reduce((s, t) => s + t, 0));
  passos.push(
    principal
      ? "Monte o prato: metade com salada e legumes, um quarto com a proteína e um quarto com o carboidrato. Pese nas primeiras semanas."
      : "Monte e coma com calma. Pode levar em pote se for sair de casa.",
  );

  let minutosComMarmita: number | undefined;
  if (principal && comReceita.some(({ r }) => r?.lote)) {
    const naHora = comReceita.filter(({ r }) => !r?.lote).map(({ r }) => r?.minutos ?? 1);
    minutosComMarmita = Math.max(3, 3 + naHora.reduce((s, t) => s + t, 0));
  }
  return { minutos: Math.round(minutos / 5) * 5 || minutos, passos, minutosComMarmita };
}

/* ------------------------------------------------------------------ */
/* Marmita da semana                                                   */
/* ------------------------------------------------------------------ */

const ORDEM_GRUPO: Grupo[] = ["leguminosa", "grao", "tuberculo", "proteina", "legume"];
const TITULO_GRUPO: Record<Grupo, string> = {
  leguminosa: "Feijão e lentilha",
  grao: "Arroz",
  tuberculo: "Batatas e raízes",
  proteina: "Proteínas",
  legume: "Legumes",
};
/** Dias em que a marmita vai para a geladeira; os demais vão para o freezer. */
const DIAS_GELADEIRA = 3;

export interface ItemMarmita {
  id: string;
  nome: string;
  grupo: Grupo;
  pronto: number;
  cru: number;
  cruComo: string;
  passo: string;
  congela: boolean;
}

export interface PoteMarmita {
  dia: number;
  refeicao: string;
  onde: "geladeira" | "freezer";
  itens: { id: string; nome: string; gramas: number; naQuarta?: boolean }[];
  naHora: string[];
}

export interface MarmitaDaSemana {
  potes: PoteMarmita[];
  grupos: { titulo: string; itens: ItemMarmita[] }[];
  etapas: { titulo: string; texto: string }[];
  minutos: number;
  geladeira: number;
  freezer: number;
  naHora: string[];
  /** O que não congela bem e é preparado na quarta à noite para quinta a domingo. */
  quarta: ItemMarmita[];
  precisaMolho: boolean;
}

/** Junta o almoço e o jantar da semana (opções escolhidas e trocas já feitas) num preparo em lote no domingo. */
export function marmitaDaSemana(dias: DiaSalvo[], escolha: (dia: number, refeicao: number) => number): MarmitaDaSemana {
  const total = new Map<string, number>();
  const totalQuarta = new Map<string, number>();
  const potes: PoteMarmita[] = [];
  const naHoraSet = new Set<string>();
  const semFreezer = new Set<string>();

  for (const d of [...dias].sort((a, b) => a.dia - b.dia))
    d.refeicoes.forEach((r, ri) => {
      if (r.livre || !ehRefeicaoPrincipal(r.nome)) return;
      const op = r.opcoes[escolha(d.dia, ri)] ?? r.opcoes[0];
      if (!op) return;
      const pote: PoteMarmita = { dia: d.dia, refeicao: r.nome, onde: d.dia <= DIAS_GELADEIRA ? "geladeira" : "freezer", itens: [], naHora: [] };
      for (const it of op.itens) {
        const rec = RECEITAS[it.alimentoId];
        if (rec?.lote) {
          // Não congela bem (ovo, batata, legumes aguados): a parte de quinta a domingo é feita na quarta à noite.
          const naQuarta = !rec.lote.congela && pote.onde === "freezer";
          const alvo = naQuarta ? totalQuarta : total;
          alvo.set(it.alimentoId, (alvo.get(it.alimentoId) ?? 0) + it.gramas);
          pote.itens.push({ id: it.alimentoId, nome: nomeCurto(it.alimentoId), gramas: it.gramas, ...(naQuarta ? { naQuarta } : {}) });
          if (naQuarta) semFreezer.add(it.alimentoId);
        } else {
          const n = nomeCurto(it.alimentoId);
          pote.naHora.push(n);
          naHoraSet.add(n);
        }
      }
      if (pote.itens.length) potes.push(pote);
    });

  const paraItem = ([id, pronto]: [string, number]): ItemMarmita => {
    const l = RECEITAS[id]!.lote!;
    const cru = l.fator === 1 ? pronto : r10(pronto / l.fator);
    return { id, nome: nomeCurto(id), grupo: l.grupo, pronto, cru, cruComo: l.cruComo, passo: l.passo(cru, r10(pronto)), congela: l.congela };
  };
  const itens = [...total.entries()].map(paraItem);
  const quarta = [...totalQuarta.entries()].map(paraItem);

  const grupos = ORDEM_GRUPO.map((g) => ({
    titulo: TITULO_GRUPO[g],
    itens: itens.filter((i) => i.grupo === g).sort((a, b) => b.pronto - a.pronto),
  })).filter((g) => g.itens.length);

  const tem = (g: Grupo) => itens.some((i) => i.grupo === g);
  const proteinas = itens.filter((i) => i.grupo === "proteina").length;
  // Fogão com várias bocas em paralelo; forno com duas assadeiras por vez.
  const fogao = Math.max(tem("leguminosa") ? 40 : 0, tem("grao") ? (itens.some((i) => i.id === "1") ? 40 : 20) : 0, tem("tuberculo") ? 25 : 0);
  const forno = Math.ceil(proteinas / 2) * 30;
  const minutos = Math.round((20 + Math.max(fogao, forno) + (tem("legume") ? 10 : 0) + 25) / 15) * 15;

  const geladeira = potes.filter((p) => p.onde === "geladeira").length;
  const freezer = potes.length - geladeira;
  const precisaMolho = itens.some((i) => i.id === "561" || i.id === "567");

  const etapas: { titulo: string; texto: string }[] = [];
  if (precisaMolho) etapas.push({ titulo: "Sábado à noite", texto: "Deixe o feijão de molho em bastante água. Isso reduz o tempo de pressão e os gases." });
  const panelas = [
    tem("leguminosa") && "o feijão na pressão",
    tem("grao") && "o arroz",
    tem("tuberculo") && "as batatas e raízes",
  ].filter(Boolean) as string[];
  etapas.push({
    titulo: "Comece pelo que demora",
    texto: `Ligue o forno a 200 °C.${panelas.length ? ` No fogão, uma boca para cada: ${panelas.join(", ").replace(/, ([^,]*)$/, " e $1")}.` : ""}`,
  });
  if (proteinas) etapas.push({ titulo: "Proteínas no forno ou na frigideira", texto: "Enquanto as panelas trabalham, tempere e leve as proteínas ao forno, duas assadeiras por vez. O que for de frigideira, faça em levas pequenas para dourar." });
  if (tem("legume")) etapas.push({ titulo: "Legumes por último", texto: "Cozinhe os legumes no vapor só até ficarem firmes: eles ainda vão ser aquecidos na hora de comer." });
  etapas.push({
    titulo: "Esfrie e monte os potes",
    texto: `Espalhe tudo em travessas para esfriar rápido (até 2 horas fora da geladeira). Pese e monte ${potes.length} potes com a lista abaixo e etiquete com o dia.`,
  });
  etapas.push({
    titulo: "Guarde",
    texto:
      `${geladeira} pote${geladeira === 1 ? "" : "s"} (segunda a quarta) na geladeira e ${freezer} (quinta a domingo) no freezer. Na véspera de cada dia, passe o pote do freezer para a geladeira.` +
      (semFreezer.size
        ? ` ${[...semFreezer].map(nomeCurto).join(", ")} não congela${semFreezer.size > 1 ? "m" : ""} bem: o domingo já cobre só segunda a quarta, e o resto você faz na quarta à noite (lista abaixo).`
        : ""),
  });

  return { potes, grupos, etapas, minutos, geladeira, freezer, naHora: [...naHoraSet], quarta, precisaMolho };
}
