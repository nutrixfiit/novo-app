import { describe, expect, it } from "vitest";
import { calcularMetas } from "@/lib/nutrix/energia";
import { montarPlano, type EntradaGerador } from "@/lib/gerador/montar";
import type { PerfilRestricoes } from "@/lib/nutrix/types";

const semRestricao: PerfilRestricoes = { alimentosRejeitados: [], tagsProibidas: [], usaEGostaDeWhey: false, refeicaoLivre: null };
const pref = { proteinas: [], carboidratos: [], frutas: [], vegetais: [] };

function entrada(over: Partial<EntradaGerador> & { peso?: number; sexo?: "masculino" | "feminino"; obj?: any }): EntradaGerador {
  const metas = calcularMetas(
    { idade: 32, sexo: over.sexo ?? "feminino", pesoKg: over.peso ?? 70, alturaCm: 165 },
    "moderadamente_ativo",
    over.obj ?? "emagrecimento",
  );
  return { metas, restricoes: semRestricao, refeicoesPorDia: 5, preferencias: pref, ...over };
}

describe("gerador de planos", () => {
  const casos: [string, EntradaGerador][] = [
    ["padrão 5 refeições", entrada({})],
    ["3 refeições, homem, ganho de massa", entrada({ refeicoesPorDia: 3, sexo: "masculino", peso: 85, obj: "ganho_massa" })],
    ["6 refeições", entrada({ refeicoesPorDia: 6 })],
    ["4 refeições, sem lactose e sem frango", entrada({ refeicoesPorDia: 4, restricoes: { ...semRestricao, tagsProibidas: ["lactose"], alimentosRejeitados: ["frango"] } })],
    ["com whey e refeição livre no sábado", entrada({ restricoes: { ...semRestricao, usaEGostaDeWhey: true, refeicaoLivre: { dia: 6 } }, refeicaoLivreQual: "jantar" })],
    ["preferências", entrada({ preferencias: { proteinas: ["Frango", "Ovos"], carboidratos: ["Arroz branco", "Batata-doce"], frutas: ["Banana", "Maçã"], vegetais: ["Alface", "Tomate"] } })],
  ];

  for (const [nome, e] of casos) {
    it(`monta 7 dias que passam na validação: ${nome}`, () => {
      const r = montarPlano(e);
      expect(r.plano.dias).toHaveLength(7);
      if (!r.validacao.ok) console.log(nome, r.validacao.erros.slice(0, 8));
      expect(r.validacao.erros).toEqual([]);
    });
  }

  it("vegetariano: fecha as calorias; proteína pode ficar abaixo e vai para revisão", () => {
    const r = montarPlano(entrada({ restricoes: { ...semRestricao, tagsProibidas: ["carne", "peixe", "frutos_do_mar"] } }));
    const graves = r.validacao.erros.filter((x) => !/proteinaG|gorduraG/.test(x));
    expect(graves).toEqual([]);
  });

  it("não usa alimento rejeitado nem restrito", () => {
    const r = montarPlano(entrada({ restricoes: { ...semRestricao, tagsProibidas: ["lactose"], alimentosRejeitados: ["frango", "banana"] } }));
    const ids = r.plano.dias.flatMap((d) => d.refeicoes.flatMap((x) => x.opcoes.flatMap((o) => o.itens.map((i) => i.alimentoId))));
    expect(ids).not.toContain("410");
    expect(ids).not.toContain("182");
    expect(ids).not.toContain("449");
  });

  it("marca a refeição livre só no dia escolhido", () => {
    const r = montarPlano(entrada({ restricoes: { ...semRestricao, refeicaoLivre: { dia: 3 } }, refeicaoLivreQual: "almoco" }));
    const livres = r.plano.dias.flatMap((d) => d.refeicoes.filter((x) => x.livre).map((x) => [d.dia, x.nome]));
    expect(livres).toEqual([[3, "Almoço"]]);
  });
});
