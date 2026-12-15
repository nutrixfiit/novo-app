import { describe, expect, it } from "vitest";
import { ajustarOpcao } from "../../src/lib/nutrix/ajuste";
import { type BaseAlimentos, preencherTotais, totalOpcao, validarPlano } from "../../src/lib/nutrix/validacao";
import type { Alimento, PerfilRestricoes, PlanoAlimentar, Refeicao } from "../../src/lib/nutrix/types";

// Alimentos SINTÉTICOS, só para testar a matemática (não são dados nutricionais reais).
const al = (id: string, nome: string, p: number, c: number, g: number, tags: string[] = []): Alimento => ({
  id, nome, estado: "pronto", fonte: "teste", tags,
  por100g: { kcal: p * 4 + c * 4 + g * 9, proteinaG: p, carboidratoG: c, gorduraG: g, fibraG: 1 },
});
const base: BaseAlimentos = new Map(
  [
    al("prot1", "Proteína teste A", 30, 0, 2, ["carne"]),
    al("prot2", "Proteína teste B", 30, 0, 2, ["peixe"]),
    al("carb1", "Batata-doce cozida (teste)", 2, 28, 0),
    al("carb2", "Carboidrato teste B", 2, 28, 0, ["gluten"]),
    al("gord", "Gordura teste", 0, 0, 100),
    al("whey", "Whey teste", 80, 8, 6, ["whey", "lactose"]),
  ].map((a) => [a.id, a]),
);

const refeicao = (nome: string): Refeicao => ({
  nome,
  opcoes: [
    { itens: [{ alimentoId: "prot1", gramas: 150 }, { alimentoId: "carb1", gramas: 300 }, { alimentoId: "gord", gramas: 10 }] },
    { itens: [{ alimentoId: "prot2", gramas: 150 }, { alimentoId: "carb2", gramas: 300 }, { alimentoId: "gord", gramas: 10 }] },
  ],
});
const planoBase = (): PlanoAlimentar => ({
  dias: ([1, 2, 3, 4, 5, 6, 7] as const).map((dia) => ({ dia, refeicoes: ["Café", "Almoço", "Lanche", "Jantar"].map(refeicao) })),
});
// 4 refeições x (207 + 360 + 90) kcal
const metas = { kcal: 2628, proteinaG: 204, carboidratoG: 336, gorduraG: 52 };
const sem: PerfilRestricoes = { alimentosRejeitados: [], tagsProibidas: [], usaEGostaDeWhey: false };

describe("validarPlano", () => {
  it("aprova plano coerente", () => {
    const r = validarPlano(preencherTotais(planoBase(), base), base, metas, sem);
    expect(r.erros).toEqual([]);
    expect(r.ok).toBe(true);
    expect(Math.round(r.totaisDiarios[0]!.porOpcao[0]!.kcal)).toBe(2628);
  });
  it("bloqueia alimento rejeitado em qualquer opção (regra fundamental)", () => {
    const r = validarPlano(preencherTotais(planoBase(), base), base, metas, { ...sem, alimentosRejeitados: ["batata doce"] });
    expect(r.ok).toBe(false);
    expect(r.erros.some((e) => e.includes("Batata-doce") && e.includes("rejeitado"))).toBe(true);
  });
  it("bloqueia restrição obrigatória por tag", () => {
    const r = validarPlano(preencherTotais(planoBase(), base), base, metas, { ...sem, tagsProibidas: ["gluten"] });
    expect(r.erros.some((e) => e.includes("restrição obrigatória"))).toBe(true);
  });
  it("detecta totais declarados inventados", () => {
    const p = preencherTotais(planoBase(), base);
    p.dias[0]!.refeicoes[0]!.opcoes[0]!.declarado!.kcal += 50;
    const r = validarPlano(p, base, metas, sem);
    expect(r.erros.some((e) => e.includes("não bate com a soma"))).toBe(true);
  });
  it("detecta opções não equivalentes", () => {
    const p = planoBase();
    p.dias[0]!.refeicoes[0]!.opcoes[1]!.itens[1]!.gramas = 100;
    const r = validarPlano(preencherTotais(p, base), base, metas, sem);
    expect(r.erros.some((e) => e.includes("não equivalentes"))).toBe(true);
  });
  it("exige 7 dias (segunda a domingo) e 2 opções", () => {
    const p = planoBase();
    p.dias.pop();
    p.dias[0]!.refeicoes[0]!.opcoes.pop();
    const r = validarPlano(preencherTotais(p, base), base, metas, sem);
    expect(r.erros.some((e) => e.includes("7 dias"))).toBe(true);
    expect(r.erros.some((e) => e.includes("Falta o dia 7"))).toBe(true);
    expect(r.erros.some((e) => e.includes("exatamente 2 opções"))).toBe(true);
  });
  it("regra do whey nos dois sentidos", () => {
    const comWhey = validarPlano(preencherTotais(planoBase(), base), base, metas, { ...sem, usaEGostaDeWhey: true });
    expect(comWhey.erros.some((e) => e.includes("Regra do whey"))).toBe(true);
    const p = planoBase();
    p.dias[0]!.refeicoes[2]!.opcoes[0]!.itens.push({ alimentoId: "whey", gramas: 30 });
    const r = validarPlano(preencherTotais(p, base), base, metas, sem);
    expect(r.erros.some((e) => e.includes("whey incluído"))).toBe(true);
  });
  it("refeição livre só se o usuário pediu, no dia escolhido, no máximo 1", () => {
    const comLivre = (dia: number) => {
      const p = planoBase();
      p.dias[dia - 1]!.refeicoes[3] = { nome: "Jantar livre", livre: true, opcoes: [] };
      return preencherTotais(p, base);
    };
    // não pediu refeição livre
    expect(validarPlano(comLivre(6), base, metas, sem).erros.some((e) => e.includes("não pediu"))).toBe(true);
    // pediu no sábado (6) e o plano tem no sábado
    expect(validarPlano(comLivre(6), base, metas, { ...sem, refeicaoLivre: { dia: 6 } }).ok).toBe(true);
    // pediu no sábado, mas veio no domingo
    expect(validarPlano(comLivre(7), base, metas, { ...sem, refeicaoLivre: { dia: 6 } }).erros.some((e) => e.includes("dia errado"))).toBe(true);
    // pediu, mas o plano não tem
    expect(validarPlano(preencherTotais(planoBase(), base), base, metas, { ...sem, refeicaoLivre: { dia: 6 } }).erros.some((e) => e.includes("não tem nenhuma"))).toBe(true);
    // duas refeições livres
    const p = planoBase();
    p.dias[5]!.refeicoes[3] = { nome: "Jantar livre", livre: true, opcoes: [] };
    p.dias[5]!.refeicoes[1] = { nome: "Almoço livre", livre: true, opcoes: [] };
    expect(validarPlano(preencherTotais(p, base), base, metas, { ...sem, refeicaoLivre: { dia: 6 } }).erros.some((e) => e.includes("Máximo"))).toBe(true);
  });
  it("detecta dia fora da meta", () => {
    const r = validarPlano(preencherTotais(planoBase(), base), base, { ...metas, kcal: 2000 }, sem);
    expect(r.erros.some((e) => e.includes("fora da meta"))).toBe(true);
  });
});

describe("ajustarOpcao", () => {
  it("aproxima a opção da meta só mexendo nas gramas", () => {
    const op = { itens: [{ alimentoId: "prot1", gramas: 100 }, { alimentoId: "carb1", gramas: 200 }, { alimentoId: "gord", gramas: 5 }] };
    const alvo = { kcal: 657, proteinaG: 51, carboidratoG: 84, gorduraG: 13 };
    const r = ajustarOpcao(op, alvo, base);
    expect(r.erroFinal).toBeLessThan(r.erroInicial);
    expect(Math.abs(r.total.kcal - 657) / 657).toBeLessThan(0.05);
    expect(r.opcao.itens.every((i) => i.gramas % 5 === 0)).toBe(true);
    expect(totalOpcao(r.opcao, base).kcal).toBeCloseTo(r.total.kcal);
  });
});
