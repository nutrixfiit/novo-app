/**
 * Cobrança ligada? Enquanto estiver desligada (fase de testes), quem entra vai direto
 * para o questionário e para o painel, sem passar pelo Stripe.
 * Para ligar: NEXT_PUBLIC_PAGAMENTO_ATIVO=true na Vercel.
 */
export const PAGAMENTO_ATIVO = process.env.NEXT_PUBLIC_PAGAMENTO_ATIVO === "true";

/** A Luna já está no ar para os assinantes? Enquanto não estiver, a página de vendas não a apresenta. */
export const LUNA_ATIVA = process.env.NEXT_PUBLIC_LUNA_ATIVA === "true";

/** Para onde vai o botão de assinar (um plano específico ou a escolha de planos). */
export function linkAssinar(plano?: string): string {
  if (!PAGAMENTO_ATIVO) return "/entrar?modo=cadastrar";
  return plano ? `/assinar?plano=${plano}` : "/assinar";
}

/** Endereço público do site, sem barra no final (canônico, Open Graph, sitemap). */
export const URL_PUBLICA = (process.env.NEXT_PUBLIC_SITE_URL || "https://nutrixfit.app.br").replace(/\/$/, "");
