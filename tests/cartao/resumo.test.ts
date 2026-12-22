import { describe, expect, it } from "vitest";
import { resumir, textos, type Campo, type CheckinResumo } from "@/lib/cartao/resumo";

const inicio = { data: "2026-11-01", pesoKg: 82.4, cinturaCm: 90 };
const c = (data: string, adesao: number | null = 1, pesoKg: number | null = 80, cinturaCm: number | null = null): CheckinResumo => ({ data, adesao, pesoKg, cinturaCm });
const tudo: Record<Campo, boolean> = { dias: true, semanas: true, plano: true, peso: true, cintura: true };
const padrao = { ...tudo, peso: false, cintura: false };

describe("resumo do cartão", () => {
  it("sem check-in não há cartão", () => expect(resumir(inicio, [], "2026-12-01")).toBeNull());

  it("conta semanas seguidas e a média do plano", () => {
    const r = resumir(inicio, [c("2026-11-08", 0.8), c("2026-11-15", 1), c("2026-11-22", 1, 79.6, 86.5)], "2026-11-23")!;
    expect(r).toMatchObject({ dias: 21, checkins: 3, semanas: 3, emDia: true, adesaoPct: 93, variacaoPesoKg: -2.8, variacaoCinturaCm: -3.5 });
  });

  it("dois check-ins na mesma semana contam como uma; um buraco quebra a sequência", () => {
    const r = resumir(inicio, [c("2026-11-02"), c("2026-11-20", 0.5), c("2026-11-27", 0.5), c("2026-11-28", 1)], "2026-11-28")!;
    expect(r.semanas).toBe(2);
    expect(r.adesoes).toEqual([0.5, 1]);
  });

  it("não diz 'sem parar' quando a sequência parou", () => {
    const r = resumir(inicio, [c("2026-11-08"), c("2026-11-15")], "2026-12-20")!;
    expect(r.emDia).toBe(false);
    expect(JSON.stringify([textos("metal", r, tudo), textos("corrida", r, tudo)]).toLowerCase()).not.toContain("sem parar");
  });

  it("peso e cintura só aparecem quando ligados", () => {
    const r = resumir(inicio, [c("2026-11-08", 1, 79.6, 86)], "2026-11-08")!;
    for (const e of ["corrida", "metal", "galaxia"] as const) {
      expect(JSON.stringify(textos(e, r, padrao))).not.toMatch(/kg|cm/);
      expect(JSON.stringify(textos(e, r, tudo))).toMatch(/kg.*cm/);
    }
  });

  it("sem o % do plano, a corrida mostra as semanas", () => {
    const r = resumir(inicio, [c("2026-11-08", null)], "2026-11-08")!;
    expect(textos("corrida", r, tudo)).toMatchObject({ numero: "1 semana", barras: [] });
  });
});
