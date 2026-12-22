/** Números do cartão de conquistas, tirados só dos check-ins da própria pessoa. */
export interface CheckinResumo {
  data: string; // yyyy-mm-dd
  adesao: number | null; // 0 a 1
  pesoKg: number | null;
  cinturaCm: number | null;
}

export interface Resumo {
  /** Dias entre o questionário e o último check-in. */
  dias: number;
  checkins: number;
  /** Semanas seguidas com check-in, contando até o último. */
  semanas: number;
  /** Falso quando o último check-in já ficou para trás (a sequência parou). */
  emDia: boolean;
  /** Adesão de cada semana da sequência, da mais antiga para a mais nova. */
  adesoes: number[];
  /** Média da adesão na sequência, em % inteiro. */
  adesaoPct: number | null;
  variacaoPesoKg: number | null;
  variacaoCinturaCm: number | null;
}

const DIA = 86_400_000;
const dias = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);
/** Até 10 dias entre check-ins ainda é "semana seguida"; menos de 5 é a mesma semana. */
const FOLGA_MAX = 10;
const MESMA_SEMANA = 5;

export function resumir(inicio: { data: string; pesoKg: number; cinturaCm: number | null }, checkins: CheckinResumo[], hoje: string): Resumo | null {
  const c = [...checkins].sort((a, b) => a.data.localeCompare(b.data));
  const ultimo = c.at(-1);
  if (!ultimo) return null;

  const semanas: (number | null)[] = [ultimo.adesao];
  let ancora = ultimo.data;
  for (const x of c.slice(0, -1).reverse()) {
    const d = dias(x.data, ancora);
    if (d < MESMA_SEMANA) continue;
    if (d > FOLGA_MAX) break;
    semanas.unshift(x.adesao);
    ancora = x.data;
  }
  const adesoes = semanas.filter((a): a is number => a != null);
  const peso = c.findLast((x) => x.pesoKg != null)?.pesoKg ?? null;
  const cintura = c.findLast((x) => x.cinturaCm != null)?.cinturaCm ?? null;
  const dif = (a: number | null, b: number | null) => (a == null || b == null ? null : Math.round((a - b) * 10) / 10);

  return {
    dias: Math.max(1, dias(inicio.data, ultimo.data)),
    checkins: c.length,
    semanas: semanas.length,
    emDia: dias(ultimo.data, hoje) <= FOLGA_MAX,
    adesoes,
    adesaoPct: adesoes.length ? Math.round((adesoes.reduce((s, a) => s + a, 0) / adesoes.length) * 100) : null,
    variacaoPesoKg: dif(peso, inicio.pesoKg),
    variacaoCinturaCm: dif(cintura, inicio.cinturaCm),
  };
}

export type Estilo = "corrida" | "metal" | "galaxia";
export type Campo = "dias" | "semanas" | "plano" | "peso" | "cintura";
export type Atleta = "f" | "m";

export interface Textos {
  /** Número grande. Em "corrida" e "plano", conta de 0 até o valor. */
  numero: string;
  conta: number | null;
  frase: string;
  barras: number[];
  detalhes: [valor: string, rotulo: string][];
}

const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);
const comSinal = (n: number, un: string) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${un}`;

/** O que aparece escrito em cada estilo. Só entram os campos que a pessoa deixou ligados. */
export function textos(estilo: Estilo, r: Resumo, mostrar: Record<Campo, boolean>): Textos {
  const seguida = r.semanas > 1 && r.emDia;
  const semanasNumero = `${r.semanas} ${plural(r.semanas, "semana", "semanas")}`;
  const semanasFrase = seguida ? "sem parar." : r.semanas === 1 ? "e contando." : "no meu plano.";
  const plano = mostrar.plano && r.adesaoPct != null;

  let principal: Campo;
  let t: Pick<Textos, "numero" | "conta" | "frase">;
  if (estilo === "corrida" && plano) {
    principal = "plano";
    t = { numero: `${r.adesaoPct}%`, conta: r.adesaoPct, frase: seguida ? "do plano. Sem parar." : "do meu plano, seguido." };
  } else if (estilo === "galaxia") {
    principal = "dias";
    t = { numero: String(r.dias), conta: null, frase: plural(r.dias, "dia por mim.", "dias por mim.") };
  } else {
    principal = "semanas";
    t = { numero: semanasNumero, conta: null, frase: semanasFrase };
  }

  const detalhes: Textos["detalhes"] = [];
  if (principal !== "dias" && mostrar.dias) detalhes.push([String(r.dias), plural(r.dias, "dia", "dias")]);
  if (principal !== "semanas" && mostrar.semanas) detalhes.push([String(r.semanas), seguida ? "semanas seguidas" : plural(r.semanas, "semana", "semanas")]);
  if (principal !== "plano" && plano) detalhes.push([`${r.adesaoPct}%`, "do plano"]);
  if (mostrar.peso && r.variacaoPesoKg != null) detalhes.push([comSinal(r.variacaoPesoKg, "kg"), "desde o início"]);
  if (mostrar.cintura && r.variacaoCinturaCm != null) detalhes.push([comSinal(r.variacaoCinturaCm, "cm"), "de cintura"]);

  return { ...t, barras: estilo === "corrida" && plano ? r.adesoes.slice(-12) : [], detalhes: detalhes.slice(0, 4) };
}
