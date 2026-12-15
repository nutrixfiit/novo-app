import { describe, expect, it } from "vitest";
import {
  esquemaQuestionario,
  precisaAcompanhamentoIndividual,
  restricoesDoQuestionario,
  wheyPermitido,
} from "../../src/lib/questionario/esquema";

const base = {
  nome: "Ana",
  idade: "32",
  sexo: "feminino",
  pesoKg: "68.5",
  alturaCm: "165",
  percentualGordura: "",
  medidas: { cinturaCm: "", quadrilCm: "98", abdomenCm: "", bracoCm: "", coxaCm: "" },
  objetivo: "emagrecimento",
  pesoDesejadoKg: "",
  nivelAtividade: "pouco_ativo",
  refeicoesPorDia: 4,
  acorda: "07:00",
  dorme: "23:00",
  turno: "dia",
  horariosFixos: "fixos",
  preparo: "basico",
  tempoPreparo: "15_30",
  comeFora: "as_vezes",
  orcamento: "medio",
  aguaLitrosDia: "",
  estiloAlimentar: "onivoro",
  confirmaVeracidade: true,
};

describe("esquemaQuestionario", () => {
  it("aceita respostas mínimas e converte números", () => {
    const q = esquemaQuestionario.parse(base);
    expect(q.pesoKg).toBe(68.5);
    expect(q.percentualGordura).toBeUndefined();
    expect(q.medidas.quadrilCm).toBe(98);
    expect(q.querRefeicaoLivre).toBe(false);
    expect(q.diaRefeicaoLivre).toBeNull();
  });
  it("recusa menor de 18 anos e peso fora da faixa", () => {
    const r = esquemaQuestionario.safeParse({ ...base, idade: "16", pesoKg: "20" });
    expect(r.success).toBe(false);
    const campos = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(campos).toContain("idade");
    expect(campos).toContain("pesoKg");
  });
  it("refeição livre exige o dia", () => {
    const r = esquemaQuestionario.safeParse({ ...base, querRefeicaoLivre: true });
    expect(r.success).toBe(false);
    expect(esquemaQuestionario.safeParse({ ...base, querRefeicaoLivre: true, diaRefeicaoLivre: 6 }).success).toBe(true);
  });
  it("exige a confirmação", () => {
    expect(esquemaQuestionario.safeParse({ ...base, confirmaVeracidade: false }).success).toBe(false);
  });
});

describe("restrições derivadas", () => {
  it("transforma rejeitados, alergias, lactose e estilo em restrições obrigatórias", () => {
    const q = esquemaQuestionario.parse({
      ...base,
      naoGosta: ["Berinjela", "berinjela"],
      naoConsegue: ["Fígado"],
      intoleranciaLactose: true,
      alergias: ["amendoim"],
      outrasAlergias: ["Kiwi"],
      estiloAlimentar: "vegetariano",
    });
    const l = restricoesDoQuestionario(q);
    expect(l).toContainEqual({ termo: "berinjela", motivo: "nao_gosta" });
    expect(l.filter((x) => x.termo === "berinjela")).toHaveLength(1);
    expect(l).toContainEqual({ termo: "fígado", motivo: "nao_consegue" });
    expect(l).toContainEqual({ tag: "lactose", motivo: "intolerancia" });
    expect(l).toContainEqual({ tag: "amendoim", motivo: "alergia" });
    expect(l).toContainEqual({ termo: "kiwi", motivo: "alergia" });
    expect(l.map((x) => x.tag)).toEqual(expect.arrayContaining(["carne", "peixe", "frutos_do_mar"]));
  });
  it("vegano bloqueia tudo de origem animal", () => {
    const l = restricoesDoQuestionario(esquemaQuestionario.parse({ ...base, estiloAlimentar: "vegano" }));
    expect(l).toContainEqual({ tag: "origem_animal", motivo: "dieta" });
  });
  it("whey só se usa e gosta, sem alergia ao leite nem dieta vegana", () => {
    const p = (x: object) => esquemaQuestionario.parse({ ...base, ...x });
    expect(wheyPermitido(p({ usaWhey: true, gostaWhey: true }))).toBe(true);
    expect(wheyPermitido(p({ usaWhey: true, gostaWhey: false }))).toBe(false);
    expect(wheyPermitido(p({ usaWhey: true, gostaWhey: true, alergias: ["leite"] }))).toBe(false);
    expect(wheyPermitido(p({ usaWhey: true, gostaWhey: true, estiloAlimentar: "vegano" }))).toBe(false);
  });
  it("sinaliza condições que pedem acompanhamento individual", () => {
    expect(precisaAcompanhamentoIndividual(esquemaQuestionario.parse({ ...base, condicoes: ["gestante"] }))).toBe(true);
    expect(precisaAcompanhamentoIndividual(esquemaQuestionario.parse({ ...base, condicoes: ["colesterol"] }))).toBe(false);
  });
});
