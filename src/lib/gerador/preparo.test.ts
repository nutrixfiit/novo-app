import { describe, expect, it } from "vitest";
import { marmitaDaSemana, modoDePreparo } from "./preparo";
import type { DiaSalvo } from "./substituir";

const almoco = (itens: [string, number][]) => ({ nome: "Almoço", opcoes: [{ itens: itens.map(([alimentoId, gramas]) => ({ alimentoId, gramas })) }] });
const cafe = { nome: "Café da manhã", opcoes: [{ itens: [{ alimentoId: "449", gramas: 170 }, { alimentoId: "7", gramas: 30 }, { alimentoId: "182", gramas: 80 }] }] };
const semana: DiaSalvo[] = [1, 2, 3, 4, 5, 6, 7].map((dia) => ({
  dia,
  refeicoes: [cafe, almoco([["410", 120], ["3", 100], ["561", 86], ["100", 80], ["91", 100], ["78", 40], ["260", 5]])],
})) as DiaSalvo[];

describe("modo de preparo", () => {
  it("ordena do mais demorado e cobre todos os itens", () => {
    const m = modoDePreparo(semana[0]!.refeicoes[1]!.opcoes[0]!.itens, "Almoço");
    expect(m.passos.length).toBe(8);
    expect(m.passos[0]).toMatch(/^Feijão/);
    expect(m.passos.at(-2)).toMatch(/^Azeite/);
    expect(m.passos[1]).toContain("40 g de arroz branco cru"); // 100 g pronto ÷ 2,5
    expect(m.minutos).toBeGreaterThan(10);
    expect(m.minutosComMarmita).toBeLessThan(m.minutos);
  });
  it("café da manhã é rápido e não fala em marmita", () => {
    const m = modoDePreparo(cafe.opcoes[0]!.itens, "Café da manhã");
    expect(m.minutos).toBeLessThanOrEqual(5);
    expect(m.minutosComMarmita).toBeUndefined();
  });
});

describe("marmita da semana", () => {
  const mm = marmitaDaSemana(semana, () => 0);
  it("soma só almoço e jantar e converte para cru", () => {
    const frango = mm.grupos.flatMap((g) => g.itens).find((i) => i.id === "410")!;
    expect(frango.pronto).toBe(840);
    expect(frango.cru).toBe(1200);
    const arroz = mm.grupos.flatMap((g) => g.itens).find((i) => i.id === "3")!;
    expect(arroz.cru).toBe(280);
    expect(mm.grupos.flatMap((g) => g.itens).some((i) => i.id === "449")).toBe(false);
  });
  it("separa geladeira, freezer e o que fica para quarta", () => {
    expect(mm.potes.length).toBe(7);
    expect(mm.geladeira).toBe(3);
    expect(mm.freezer).toBe(4);
    const batata = mm.grupos.flatMap((g) => g.itens).find((i) => i.id === "91")!;
    expect(batata.pronto).toBe(300);
    expect(mm.quarta.find((i) => i.id === "91")!.pronto).toBe(400);
    expect(mm.naHora).toEqual(expect.arrayContaining(["Alface", "Azeite de oliva"]));
    expect(mm.precisaMolho).toBe(true);
  });
  it("respeita a opção escolhida e ignora refeição livre", () => {
    const d = structuredClone(semana);
    d[0]!.refeicoes[1] = { nome: "Almoço", livre: true, opcoes: [] } as never;
    expect(marmitaDaSemana(d, () => 0).potes.length).toBe(6);
  });
});
