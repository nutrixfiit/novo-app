// Planos de assinatura. Este arquivo é só o valor INICIAL (o mesmo que a migração grava no banco).
// Depois de publicado, preço, recursos e destaque são alterados em /admin/planos, sem mexer no código,
// e a página de vendas, a tela de assinar e o pagamento leem sempre o mesmo lugar: a tabela `ofertas`.

export type IdOferta = "mensal" | "trimestral" | "anual";

export interface Oferta {
  id: IdOferta;
  nome: string;
  precoCentavos: number;
  /** Intervalo da cobrança, no formato do Stripe. */
  intervalo: "month" | "year";
  intervaloQtd: number;
  resumo: string;
  recursos: string[];
  destaque: boolean;
  ativo: boolean;
}

const COMUNS = [
  "Plano alimentar de 7 dias, feito com as suas respostas",
  "2 opções equivalentes em cada refeição",
  "Gramas, medidas caseiras e modo de preparo",
  "Troca de alimentos com quantidades recalculadas",
  "Revisão do plano por nutricionista",
  "Check-in semanal de peso, medidas e fotos",
];

export const OFERTAS_PADRAO: Oferta[] = [
  { id: "mensal", nome: "Mensal", precoCentavos: 4990, intervalo: "month", intervaloQtd: 1, resumo: "Para começar sem compromisso longo.", recursos: COMUNS, destaque: false, ativo: true },
  { id: "trimestral", nome: "Trimestral", precoCentavos: 11990, intervalo: "month", intervaloQtd: 3, resumo: "Tempo para o plano acompanhar a sua tendência.", recursos: COMUNS, destaque: false, ativo: true },
  { id: "anual", nome: "Anual", precoCentavos: 39990, intervalo: "year", intervaloQtd: 1, resumo: "O menor valor por mês.", recursos: COMUNS, destaque: true, ativo: true },
];

export const mesesDe = (o: Pick<Oferta, "intervalo" | "intervaloQtd">) => (o.intervalo === "year" ? 12 : 1) * o.intervaloQtd;

export const reais = (centavos: number) => (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");

/** "por mês", "a cada 3 meses", "por ano". */
export function periodo(o: Pick<Oferta, "intervalo" | "intervaloQtd">): string {
  const m = mesesDe(o);
  return m === 1 ? "por mês" : m === 12 ? "por ano" : `a cada ${m} meses`;
}

/** Quanto se economiza em relação a pagar o plano mensal pelo mesmo tempo (null se não houver economia). */
export function economia(o: Oferta, ofertas: Oferta[]): { centavos: number; pct: number } | null {
  const mensal = ofertas.find((x) => mesesDe(x) === 1);
  const m = mesesDe(o);
  if (!mensal || m === 1) return null;
  const cheio = mensal.precoCentavos * m;
  const centavos = cheio - o.precoCentavos;
  return centavos > 0 ? { centavos, pct: Math.floor((centavos / cheio) * 100) } : null;
}

/** Lê o preço digitado no painel ("1.049,90", "49,90", "49.9") em centavos. */
export function lerPreco(texto: string): number | null {
  const limpo = texto.replace(/[R$\s\u00a0]/g, "");
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(limpo)) return null;
  const normal = limpo.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(limpo) ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  const c = Math.round(Number(normal) * 100);
  return c >= 100 && c <= 1_000_000 ? c : null;
}
