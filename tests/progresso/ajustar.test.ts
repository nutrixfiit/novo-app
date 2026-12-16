import { describe, expect, it } from "vitest";
import { calcularMetas } from "@/lib/nutrix/energia";
import { montarPlano } from "@/lib/gerador/montar";
import { totalItens, type DiaSalvo } from "@/lib/gerador/substituir";
import { avaliarCheckin, metasComNovaKcal, reescalarPlano } from "@/lib/progresso/ajustar";
import type { PerfilRestricoes } from "@/lib/nutrix/types";

const restr: PerfilRestricoes = { alimentosRejeitados: [], tagsProibidas: [], usaEGostaDeWhey: true, refeicaoLivre: { dia: 6 } };
const pref = { proteinas: [], carboidratos: [], frutas: [], vegetais: [] };

function kcalDoDia(d: DiaSalvo, o: number) {
  return d.refeicoes.filter((r) => !r.livre).reduce((s, r) => s + totalItens(r.opcoes[o]!.itens).kcal, 0);
}

describe("check-in: metas", () => {
  it("mantém a proteína e tira a diferença de carboidrato e gordura", () => {
    const m = { kcal: 2000, proteinaG: 150, carboidratoG: 200, gorduraG: 67, fibraG: 30 };
    const n = metasComNovaKcal(m, 1850);
    expect(n.proteinaG).toBe(150);
    expect(n.fibraG).toBe(30);
    expect(n.carboidratoG).toBeLessThan(200);
    expect(n.gorduraG).toBeLessThan(67);
    const kcal = n.proteinaG * 4 + n.carboidratoG * 4 + n.gorduraG * 9;
    expect(Math.abs(kcal - 1850)).toBeLessThan(15);
  });
});

describe("check-in: decisão", () => {
  const meta = { kcal: 1800, proteinaG: 130, carboidratoG: 180, gorduraG: 60, fibraG: 28 };
  const base = { objetivo: "emagrecimento" as const, meta, pisoKcal: 1400, adesao: 0.9, ultimoAjuste: null, hoje: "2026-02-15" };

  it("espera mais dados com só duas pesagens", () => {
    const r = avaliarCheckin({ ...base, pesagens: [{ data: "2026-02-01", pesoKg: 80 }, { data: "2026-02-08", pesoKg: 80 }] });
    expect(r.decisao.acao).toBe("aguardar_dados");
    expect(r.novaMeta).toBeNull();
  });
  it("reduz quando o peso estagna por 2 semanas", () => {
    const r = avaliarCheckin({ ...base, pesagens: [
      { data: "2026-02-01", pesoKg: 80 }, { data: "2026-02-08", pesoKg: 80.1 }, { data: "2026-02-15", pesoKg: 79.9 } ] });
    expect(r.decisao.acao).toBe("reduzir");
    expect(r.novaMeta!.kcal).toBe(1650);
  });
  it("não ajusta de novo antes de 14 dias do último ajuste", () => {
    const r = avaliarCheckin({ ...base, ultimoAjuste: "2026-02-08", pesagens: [
      { data: "2026-02-01", pesoKg: 80 }, { data: "2026-02-08", pesoKg: 80.1 }, { data: "2026-02-15", pesoKg: 79.9 } ] });
    expect(r.decisao.acao).toBe("aguardar_dados");
    expect(r.novaMeta).toBeNull();
  });
  it("com adesão baixa não mexe nas calorias", () => {
    const r = avaliarCheckin({ ...base, adesao: 0.4, pesagens: [
      { data: "2026-02-01", pesoKg: 80 }, { data: "2026-02-08", pesoKg: 80 }, { data: "2026-02-15", pesoKg: 80 } ] });
    expect(r.decisao.acao).toBe("reforcar_adesao");
    expect(r.novaMeta).toBeNull();
  });
});

describe("check-in: plano reajustado", () => {
  for (const [nome, sexo, peso, obj, refs, nova] of [
    ["mulher emagrecimento, -150 kcal", "feminino", 75, "emagrecimento", 5, -150],
    ["homem ganho de massa, +150 kcal", "masculino", 80, "ganho_massa", 4, 150],
  ] as const) {
    it(`acompanha a nova meta sem trocar alimentos: ${nome}`, () => {
      const metas = calcularMetas({ idade: 32, sexo, pesoKg: peso, alturaCm: 168 }, "pouco_ativo", obj);
      const { plano } = montarPlano({ metas, restricoes: restr, refeicoesPorDia: refs, preferencias: pref });
      const dias = plano.dias as unknown as DiaSalvo[];
      const antes = { kcal: metas.kcal, proteinaG: metas.proteinaG, carboidratoG: metas.carboidratoG, gorduraG: metas.gorduraG, fibraG: metas.fibraG };
      const depois = metasComNovaKcal(antes, metas.kcal + nova);
      const novos = reescalarPlano(dias, antes, depois);
      for (let i = 0; i < dias.length; i++) {
        if (dias[i]!.dia === 6) continue; // dia com refeição livre
        for (const o of [0, 1]) {
          const delta = kcalDoDia(novos[i]!, o) - kcalDoDia(dias[i]!, o);
          // Acompanha a mudança com folga (arredondamento de 5 g e limites de porção).
          expect(Math.sign(delta)).toBe(Math.sign(nova));
          expect(Math.abs(delta - nova)).toBeLessThan(40);
        }
        // Mesmos alimentos, só gramas diferentes.
        novos[i]!.refeicoes.forEach((r, ri) =>
          r.opcoes.forEach((op, oi) =>
            expect(op.itens.map((x) => x.alimentoId)).toEqual(dias[i]!.refeicoes[ri]!.opcoes[oi]!.itens.map((x) => x.alimentoId)),
          ),
        );
      }
    });
  }

  it("não muda nada quando a meta é a mesma", () => {
    const metas = calcularMetas({ idade: 30, sexo: "feminino", pesoKg: 65, alturaCm: 165 }, "pouco_ativo", "manutencao");
    const { plano } = montarPlano({ metas, restricoes: restr, refeicoesPorDia: 5, preferencias: pref });
    const dias = plano.dias as unknown as DiaSalvo[];
    const m = { kcal: metas.kcal, proteinaG: metas.proteinaG, carboidratoG: metas.carboidratoG, gorduraG: metas.gorduraG, fibraG: metas.fibraG };
    expect(reescalarPlano(dias, m, m)).toBe(dias);
  });
});
