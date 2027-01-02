import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { montarDemo } from "@/components/ani/demo";
import { EVOLUCAO } from "@/components/ani/evolucao";
import { perguntas } from "@/components/ani/perguntas";
import { OFERTAS_PADRAO } from "@/lib/ofertas/padrao";

const demo = montarDemo();

describe("demonstrações da página de vendas", () => {
  it("as opções A e B de cada refeição são mesmo equivalentes", () => {
    for (const r of demo.refeicoes) {
      const [a, b] = r.opcoes;
      expect(Math.abs(a.total.kcal - b.total.kcal) / a.total.kcal, r.nome).toBeLessThan(0.12);
      expect(Math.abs(a.total.proteinaG - b.total.proteinaG), r.nome).toBeLessThanOrEqual(8);
    }
  });
  it("o dia fecha perto da meta", () => {
    const dia = demo.refeicoes.reduce((s, r) => s + r.opcoes[0].total.kcal, 0);
    expect(Math.abs(dia - demo.metas.kcal) / demo.metas.kcal).toBeLessThan(0.05);
    expect(demo.metas.pct.p + demo.metas.pct.c + demo.metas.pct.g).toBe(100);
  });
  it("as trocas mantêm a refeição", () => {
    expect(demo.troca.opcoes).toHaveLength(3);
    for (const o of demo.troca.opcoes) expect(Math.abs(o.total.kcal - demo.troca.antes.kcal)).toBeLessThan(20);
  });
  it("só fala da Luna quando ela está no ar, e os preços vêm da tabela", () => {
    expect(JSON.stringify(perguntas(OFERTAS_PADRAO, false))).not.toContain("Luna");
    expect(JSON.stringify(perguntas(OFERTAS_PADRAO, true))).toContain("Luna");
    expect(JSON.stringify(perguntas([{ ...OFERTAS_PADRAO[0]!, precoCentavos: 5990 }], false))).toContain("R$ 59,90 por mês");
  });
  it.runIf(process.env.GRAVAR_DEMO)("grava os números usados por scripts/landing/telas.mjs", () => {
    writeFileSync("/tmp/demo.json", JSON.stringify({ ...demo, evolucao: EVOLUCAO }));
  });
});
