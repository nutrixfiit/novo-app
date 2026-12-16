import { describe, expect, it } from "vitest";
import { calcularMetas } from "@/lib/nutrix/energia";
import { alimentosPermitidos, montarPlano } from "@/lib/gerador/montar";
import { desfazerNaOpcao, substitutosPara, totalItens, trocarNaOpcao } from "@/lib/gerador/substituir";
import type { PerfilRestricoes } from "@/lib/nutrix/types";

const semRestricao: PerfilRestricoes = { alimentosRejeitados: [], tagsProibidas: [], usaEGostaDeWhey: true, refeicaoLivre: null };
const pref = { proteinas: [], carboidratos: [], frutas: [], vegetais: [] };

describe("troca de alimentos", () => {
  for (const [nome, sexo, peso, obj, refs] of [
    ["mulher emagrecimento 5 refeições", "feminino", 70, "emagrecimento", 5],
    ["homem ganho de massa 3 refeições", "masculino", 85, "ganho_massa", 3],
    ["6 refeições", "feminino", 60, "manutencao", 6],
  ] as const) {
    it(`mantém as calorias da refeição ao trocar qualquer alimento: ${nome}`, () => {
      const metas = calcularMetas({ idade: 30, sexo, pesoKg: peso, alturaCm: 170 }, "moderadamente_ativo", obj);
      const { plano } = montarPlano({ metas, restricoes: semRestricao, refeicoesPorDia: refs, preferencias: pref });
      const permitidos = new Set(alimentosPermitidos(semRestricao).map((i) => i.alimento.id));
      let trocas = 0;
      let piorKcal = 0;
      let somaKcal = 0;
      for (const d of plano.dias.slice(0, 2))
        for (const r of d.refeicoes)
          for (const op of r.opcoes)
            op.itens.forEach((it, k) => {
              const ids = op.itens.map((x) => x.alimentoId);
              for (const s of substitutosPara(it.alimentoId, r.nome, ids, permitidos)) {
                const nova = trocarNaOpcao(op, k, s.alimento.id, r.nome);
                const antes = totalItens(op.itens);
                const depois = totalItens(nova.itens);
                const desvio = Math.abs(depois.kcal - antes.kcal) / antes.kcal;
                piorKcal = Math.max(piorKcal, desvio);
                somaKcal += desvio;
                trocas++;
                expect(nova.itens[k]!.alimentoId).toBe(s.alimento.id);
                expect(nova.itens.every((x) => x.gramas > 0)).toBe(true);
                expect(desvio).toBeLessThan(0.07);
                expect(desfazerNaOpcao(nova).itens).toEqual(op.itens);
              }
            });
      expect(trocas).toBeGreaterThan(50);
      expect(somaKcal / trocas).toBeLessThan(0.015);
      console.log(nome, trocas, "trocas; pior desvio de kcal", (piorKcal * 100).toFixed(1) + "%", "médio", ((somaKcal / trocas) * 100).toFixed(2) + "%");
    });
  }

  it("só oferece alimentos permitidos e do mesmo grupo", () => {
    const restr = { ...semRestricao, tagsProibidas: ["lactose"], alimentosRejeitados: ["mamão"] };
    const permitidos = new Set(alimentosPermitidos(restr).map((i) => i.alimento.id));
    const subs = substitutosPara("235", "Lanche da manhã", ["235"], permitidos).map((i) => i.nome);
    expect(subs).not.toContain("Mamão papaia");
    expect(subs).toContain("Banana prata");
    expect(subs.every((n) => !/arroz|frango/i.test(n))).toBe(true);
    const leves = substitutosPara("488", "Café da manhã", ["488"], permitidos).map((i) => i.nome);
    expect(leves).not.toContain("Iogurte natural desnatado");
    const almoco = substitutosPara("488", "Almoço", ["488"], permitidos).map((i) => i.nome);
    expect(almoco).toContain("Peito de frango grelhado");
  });
});
