// Questionário inicial da NutriX (especificação, seção 2).
// Este módulo é compartilhado entre o formulário (cliente) e a ação que salva (servidor).

import { z } from "zod";

export const DIAS_SEMANA = [
  { valor: 1, nome: "Segunda" },
  { valor: 2, nome: "Terça" },
  { valor: 3, nome: "Quarta" },
  { valor: 4, nome: "Quinta" },
  { valor: 5, nome: "Sexta" },
  { valor: 6, nome: "Sábado" },
  { valor: 7, nome: "Domingo" },
] as const;

export const OBJETIVOS = [
  { valor: "emagrecimento", nome: "Emagrecimento", desc: "Reduzir o peso corporal." },
  { valor: "perda_gordura_preservando_massa", nome: "Perder gordura preservando massa magra", desc: "Secar mantendo os músculos." },
  { valor: "ganho_massa", nome: "Ganho de massa muscular", desc: "Ganhar peso e músculos." },
  { valor: "hipertrofia_controle_gordura", nome: "Hipertrofia com controle de gordura", desc: "Ganhar músculos sem acumular gordura." },
  { valor: "manutencao", nome: "Manutenção do peso", desc: "Manter o peso atual comendo bem." },
  { valor: "reeducacao_alimentar", nome: "Reeducação alimentar", desc: "Criar hábitos melhores, sem pressa." },
  { valor: "qualidade_alimentar", nome: "Melhorar a qualidade da alimentação", desc: "Comer melhor, sem foco no peso." },
] as const;

export const NIVEIS_ATIVIDADE = [
  { valor: "sedentario", nome: "Sedentário", desc: "Trabalho sentado e pouco ou nenhum exercício." },
  { valor: "pouco_ativo", nome: "Pouco ativo", desc: "Exercício leve 1 a 3 vezes por semana." },
  { valor: "moderadamente_ativo", nome: "Moderadamente ativo", desc: "Exercício moderado 3 a 5 vezes por semana." },
  { valor: "muito_ativo", nome: "Muito ativo", desc: "Exercício intenso 6 a 7 vezes por semana." },
  { valor: "extremamente_ativo", nome: "Extremamente ativo", desc: "Treino pesado diário ou trabalho físico intenso." },
] as const;

export const PROTEINAS = ["Frango", "Carne bovina", "Carne suína", "Peixe", "Ovos", "Atum/sardinha em lata", "Frutos do mar", "Queijos", "Iogurte", "Feijão/lentilha/grão-de-bico", "Tofu/soja"];
export const CARBOIDRATOS = ["Arroz branco", "Arroz integral", "Feijão", "Batata", "Batata-doce", "Mandioca/aipim", "Macarrão", "Pão francês", "Pão integral", "Tapioca", "Cuscuz", "Aveia", "Milho"];
export const FRUTAS = ["Banana", "Maçã", "Mamão", "Laranja", "Morango", "Uva", "Abacaxi", "Melancia", "Manga", "Pera", "Kiwi", "Abacate"];
export const VEGETAIS = ["Alface", "Tomate", "Cenoura", "Brócolis", "Abobrinha", "Abóbora", "Pepino", "Couve", "Espinafre", "Beterraba", "Chuchu", "Repolho", "Vagem", "Berinjela"];
export const ALERGIAS = [
  { valor: "leite", nome: "Leite (proteína do leite)" },
  { valor: "ovo", nome: "Ovo" },
  { valor: "amendoim", nome: "Amendoim" },
  { valor: "castanhas", nome: "Castanhas e nozes" },
  { valor: "soja", nome: "Soja" },
  { valor: "peixe", nome: "Peixe" },
  { valor: "frutos_do_mar", nome: "Frutos do mar" },
  { valor: "gluten", nome: "Trigo/glúten (alergia ou doença celíaca)" },
] as const;
export const CONDICOES = [
  { valor: "diabetes", nome: "Diabetes ou pré-diabetes" },
  { valor: "hipertensao", nome: "Pressão alta" },
  { valor: "colesterol", nome: "Colesterol ou triglicerídeos altos" },
  { valor: "renal", nome: "Doença renal" },
  { valor: "hepatica", nome: "Doença no fígado" },
  { valor: "tireoide", nome: "Problema de tireoide" },
  { valor: "gastrite_refluxo", nome: "Gastrite ou refluxo" },
  { valor: "intestino", nome: "Intestino irritável ou outro problema intestinal" },
  { valor: "gestante", nome: "Gestante" },
  { valor: "lactante", nome: "Amamentando" },
  { valor: "transtorno_alimentar", nome: "Transtorno alimentar (atual ou passado)" },
  { valor: "bariatrica", nome: "Cirurgia bariátrica" },
] as const;
/** Condições em que o plano só pode seguir com acompanhamento individual. */
export const CONDICOES_ALERTA = ["renal", "hepatica", "gestante", "lactante", "transtorno_alimentar", "bariatrica", "diabetes"];

const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato 07:30");
const lista = z.array(z.string().trim().min(1).max(60)).max(40);
const numeroOpcional = (min: number, max: number) =>
  z.union([z.coerce.number().min(min).max(max), z.literal("").transform(() => undefined)]).optional();

export const esquemaQuestionario = z
  .object({
    // 1. Sobre você
    nome: z.string().trim().min(2, "Informe seu nome").max(80),
    idade: z.coerce.number().int().min(18, "A NutriX é para maiores de 18 anos").max(100),
    sexo: z.enum(["masculino", "feminino"]),
    pesoKg: z.coerce.number().min(30, "Peso entre 30 e 300 kg").max(300, "Peso entre 30 e 300 kg"),
    alturaCm: z.coerce.number().min(120, "Altura entre 120 e 230 cm").max(230, "Altura entre 120 e 230 cm"),
    percentualGordura: numeroOpcional(3, 70),
    medidas: z.object({
      cinturaCm: numeroOpcional(40, 250),
      quadrilCm: numeroOpcional(50, 250),
      abdomenCm: numeroOpcional(40, 250),
      bracoCm: numeroOpcional(15, 80),
      coxaCm: numeroOpcional(25, 120),
    }),
    // 2. Objetivo e atividade
    objetivo: z.enum(OBJETIVOS.map((o) => o.valor) as [string, ...string[]]),
    pesoDesejadoKg: numeroOpcional(30, 300),
    nivelAtividade: z.enum(NIVEIS_ATIVIDADE.map((n) => n.valor) as [string, ...string[]]),
    exercicios: z.string().trim().max(300).default(""),
    // 3. Rotina
    refeicoesPorDia: z.coerce.number().int().min(3).max(6),
    acorda: hora,
    dorme: hora,
    horariosRefeicoes: z.string().trim().max(200).default(""),
    turno: z.enum(["dia", "noite", "alternado"]),
    horariosFixos: z.enum(["fixos", "variaveis"]),
    preparo: z.enum(["nao_cozinha", "basico", "cozinha_bem"]),
    tempoPreparo: z.enum(["ate_15", "15_30", "mais_30"]),
    comeFora: z.enum(["nunca", "as_vezes", "frequente"]),
    refeicoesFora: lista.default([]),
    orcamento: z.enum(["economico", "medio", "livre"]),
    aguaLitrosDia: numeroOpcional(0, 10),
    // 4. Preferências
    favoritos: lista.default([]),
    querComerMais: lista.default([]),
    proteinas: lista.default([]),
    carboidratos: lista.default([]),
    frutas: lista.default([]),
    vegetais: lista.default([]),
    // 5. O que não come (regra fundamental)
    naoGosta: lista.default([]),
    naoConsegue: lista.default([]),
    // 6. Restrições e saúde
    intoleranciaLactose: z.boolean().default(false),
    alergias: z.array(z.enum(ALERGIAS.map((a) => a.valor) as [string, ...string[]])).default([]),
    outrasAlergias: lista.default([]),
    estiloAlimentar: z.enum(["onivoro", "pescetariano", "vegetariano", "vegano"]),
    condicoes: z.array(z.enum(CONDICOES.map((c) => c.valor) as [string, ...string[]])).default([]),
    medicamentos: z.string().trim().max(300).default(""),
    orientacaoProfissional: z.string().trim().max(300).default(""),
    // 7. Suplementos
    usaWhey: z.boolean().default(false),
    gostaWhey: z.boolean().default(false),
    saborWhey: z.string().trim().max(60).default(""),
    usaCreatina: z.boolean().default(false),
    outrosSuplementos: z.string().trim().max(200).default(""),
    // 8. Refeição livre (opcional)
    querRefeicaoLivre: z.boolean().default(false),
    diaRefeicaoLivre: z.coerce.number().int().min(1).max(7).nullable().default(null),
    refeicaoLivreQual: z.enum(["cafe", "almoco", "lanche", "jantar"]).nullable().default(null),
    // 9. Confirmação
    confirmaVeracidade: z.literal(true, { errorMap: () => ({ message: "Confirme que as informações estão corretas" }) }),
  })
  .superRefine((d, ctx) => {
    if (d.querRefeicaoLivre && !d.diaRefeicaoLivre)
      ctx.addIssue({ code: "custom", path: ["diaRefeicaoLivre"], message: "Escolha o dia da refeição livre" });
  });

export type RespostasQuestionario = z.input<typeof esquemaQuestionario>;
export type Questionario = z.output<typeof esquemaQuestionario>;

export type LinhaRejeitado = {
  termo?: string;
  tag?: string;
  motivo: "nao_gosta" | "nao_consegue" | "alergia" | "intolerancia" | "dieta";
};

/** Converte as respostas em restrições obrigatórias (regra fundamental, alergias, intolerâncias e dieta). */
export function restricoesDoQuestionario(q: Questionario): LinhaRejeitado[] {
  const linhas: LinhaRejeitado[] = [];
  const vistos = new Set<string>();
  const add = (l: LinhaRejeitado) => {
    const chave = `${l.termo ?? ""}|${l.tag ?? ""}`;
    if (vistos.has(chave)) return;
    vistos.add(chave);
    linhas.push(l);
  };
  q.naoGosta.forEach((t) => add({ termo: t.toLowerCase(), motivo: "nao_gosta" }));
  q.naoConsegue.forEach((t) => add({ termo: t.toLowerCase(), motivo: "nao_consegue" }));
  if (q.intoleranciaLactose) add({ tag: "lactose", motivo: "intolerancia" });
  q.alergias.forEach((a) => add({ tag: a, motivo: "alergia" }));
  q.outrasAlergias.forEach((t) => add({ termo: t.toLowerCase(), motivo: "alergia" }));
  if (q.estiloAlimentar === "vegano") add({ tag: "origem_animal", motivo: "dieta" });
  if (q.estiloAlimentar === "vegetariano" || q.estiloAlimentar === "pescetariano") add({ tag: "carne", motivo: "dieta" });
  if (q.estiloAlimentar === "vegetariano") {
    add({ tag: "peixe", motivo: "dieta" });
    add({ tag: "frutos_do_mar", motivo: "dieta" });
  }
  return linhas;
}

/** Whey só entra no plano se a pessoa usa E gosta, e não tem alergia ao leite nem dieta vegana. */
export function wheyPermitido(q: Questionario): boolean {
  return q.usaWhey && q.gostaWhey && !q.alergias.includes("leite") && q.estiloAlimentar !== "vegano";
}

export function precisaAcompanhamentoIndividual(q: Questionario): boolean {
  return q.condicoes.some((c) => CONDICOES_ALERTA.includes(c));
}
