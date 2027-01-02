import { describe, expect, it } from "vitest";
import { economia, lerPreco, OFERTAS_PADRAO, periodo, reais } from "@/lib/ofertas/padrao";

const de = (id: string) => OFERTAS_PADRAO.find((o) => o.id === id)!;

describe("ofertas", () => {
  it("calcula a economia em relação ao mensal", () => {
    expect(economia(de("mensal"), OFERTAS_PADRAO)).toBeNull();
    expect(economia(de("trimestral"), OFERTAS_PADRAO)).toEqual({ centavos: 2980, pct: 19 });
    expect(economia(de("anual"), OFERTAS_PADRAO)).toEqual({ centavos: 19890, pct: 33 });
  });
  it("não inventa economia quando o plano longo sai mais caro", () => {
    expect(economia({ ...de("anual"), precoCentavos: 70000 }, OFERTAS_PADRAO)).toBeNull();
  });
  it("escreve preço e período", () => {
    expect(OFERTAS_PADRAO.map((o) => `${reais(o.precoCentavos)} ${periodo(o)}`)).toEqual(["R$ 49,90 por mês", "R$ 119,90 a cada 3 meses", "R$ 399,90 por ano"]);
  });
  it("lê preços digitados no painel", () => {
    expect(["49,90", "R$ 1.049,90", "49.9", "399", "1.049"].map(lerPreco)).toEqual([4990, 104990, 4990, 39900, 104900]);
    expect(["", "abc", "-5", "0,10", "49,999"].map(lerPreco)).toEqual([null, null, null, null, null]);
  });
});
