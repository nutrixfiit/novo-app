import { describe, expect, it } from "vitest";
import { decidirAdaptacao, tendencia } from "../../src/lib/nutrix/adaptacao";

const base = { objetivo: "emagrecimento" as const, kcalAtual: 2200, pisoKcal: 1800, adesao: 0.9 };

describe("adaptação gradual", () => {
  it("não muda nada com uma única semana (90 -> 89,5 kg)", () => {
    const d = decidirAdaptacao({ ...base, pesagens: [{ data: "2026-01-01", pesoKg: 90 }, { data: "2026-01-08", pesoKg: 89.5 }] });
    expect(d.acao).toBe("aguardar_dados");
    expect(d.novaKcal).toBe(2200);
  });
  it("mantém quando a tendência está na faixa", () => {
    const d = decidirAdaptacao({ ...base, pesagens: [
      { data: "2026-01-01", pesoKg: 90 }, { data: "2026-01-08", pesoKg: 89.4 }, { data: "2026-01-15", pesoKg: 88.7 } ] });
    expect(d.acao).toBe("manter");
  });
  it("reduz gradualmente quando o peso estagna", () => {
    const d = decidirAdaptacao({ ...base, pesagens: [
      { data: "2026-01-01", pesoKg: 90 }, { data: "2026-01-08", pesoKg: 90.1 }, { data: "2026-01-15", pesoKg: 89.9 } ] });
    expect(d.acao).toBe("reduzir");
    expect(2200 - d.novaKcal).toBeLessThanOrEqual(150);
  });
  it("não reduz abaixo do piso", () => {
    const d = decidirAdaptacao({ ...base, kcalAtual: 1800, pesagens: [
      { data: "2026-01-01", pesoKg: 90 }, { data: "2026-01-08", pesoKg: 90 }, { data: "2026-01-15", pesoKg: 90 } ] });
    expect(d.novaKcal).toBe(1800);
  });
  it("com baixa adesão, reforça adesão em vez de cortar calorias", () => {
    const d = decidirAdaptacao({ ...base, adesao: 0.5, pesagens: [
      { data: "2026-01-01", pesoKg: 90 }, { data: "2026-01-08", pesoKg: 90 }, { data: "2026-01-15", pesoKg: 90 } ] });
    expect(d.acao).toBe("reforcar_adesao");
  });
  it("tendência por regressão", () => {
    expect(tendencia([{ data: "2026-01-01", pesoKg: 90 }, { data: "2026-01-15", pesoKg: 89 }])).toBeCloseTo(-0.5);
  });
});
