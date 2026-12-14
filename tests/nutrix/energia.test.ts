import { describe, expect, it } from "vitest";
import { calcularMetas, pesoReferencia, tmbKatchMcArdle, tmbMifflin } from "../../src/lib/nutrix/energia";

const homem = { idade: 30, sexo: "masculino", pesoKg: 80, alturaCm: 180 } as const;
const mulher = { idade: 30, sexo: "feminino", pesoKg: 60, alturaCm: 165 } as const;

describe("TMB", () => {
  it("Mifflin-St Jeor", () => {
    expect(tmbMifflin(homem)).toBe(1780);
    expect(tmbMifflin(mulher)).toBeCloseTo(1320.25);
  });
  it("Katch-McArdle quando há % de gordura", () => {
    expect(tmbKatchMcArdle({ ...homem, percentualGordura: 20 })).toBeCloseTo(370 + 21.6 * 64);
    expect(calcularMetas({ ...homem, percentualGordura: 20 }, "sedentario", "manutencao").formulaTmb).toBe("katch_mcardle");
  });
});

describe("metas", () => {
  it("kcal sempre bate com 4P + 4C + 9G", () => {
    for (const obj of ["emagrecimento", "ganho_massa", "manutencao", "perda_gordura_preservando_massa"] as const) {
      const m = calcularMetas(homem, "moderadamente_ativo", obj);
      expect(m.kcal).toBe(m.proteinaG * 4 + m.carboidratoG * 4 + m.gorduraG * 9);
    }
  });
  it("GET usa o fator de atividade", () => {
    expect(calcularMetas(homem, "moderadamente_ativo", "manutencao").get).toBe(Math.round(1780 * 1.55));
  });
  it("objetivo muda calorias e distribuição (sem % fixa)", () => {
    const e = calcularMetas(homem, "moderadamente_ativo", "emagrecimento");
    const g = calcularMetas(homem, "moderadamente_ativo", "ganho_massa");
    expect(e.kcal).toBeLessThan(g.kcal);
    expect((e.proteinaG * 4) / e.kcal).not.toBeCloseTo((g.proteinaG * 4) / g.kcal, 2);
  });
  it("limita déficit a 750 kcal", () => {
    const m = calcularMetas({ idade: 28, sexo: "masculino", pesoKg: 130, alturaCm: 190 }, "extremamente_ativo", "emagrecimento");
    expect(m.get - (m.get + m.ajusteCaloricoPct * m.get)).toBeLessThanOrEqual(751);
    expect(m.avisos.join()).toMatch(/Déficit limitado/);
  });
  it("respeita piso de segurança", () => {
    const m = calcularMetas({ idade: 60, sexo: "feminino", pesoKg: 48, alturaCm: 150 }, "sedentario", "emagrecimento");
    expect(m.kcal).toBeGreaterThanOrEqual(Math.max(1200, m.tmb) - 5);
  });
  it("obesidade usa peso ajustado para proteína", () => {
    const d = { idade: 40, sexo: "masculino", pesoKg: 130, alturaCm: 175 } as const;
    expect(pesoReferencia(d)).toBeLessThan(130);
    const m = calcularMetas(d, "pouco_ativo", "emagrecimento");
    expect(m.proteinaG).toBeLessThan(1.8 * 130);
  });
  it("água e fibra", () => {
    const m = calcularMetas(homem, "muito_ativo", "manutencao");
    expect(m.aguaMl).toBe(80 * 35 + 500);
    expect(m.fibraG).toBeGreaterThanOrEqual(25);
  });
  it("rejeita dados absurdos", () => {
    expect(() => calcularMetas({ ...homem, pesoKg: 5 }, "sedentario", "manutencao")).toThrow(/Dados inválidos/);
  });
});
