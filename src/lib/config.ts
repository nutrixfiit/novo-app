/**
 * Cobrança ligada? Enquanto estiver desligada (fase de testes), quem entra vai direto
 * para o questionário e para o painel, sem passar pelo Stripe.
 * Para ligar: NEXT_PUBLIC_PAGAMENTO_ATIVO=true na Vercel.
 */
export const PAGAMENTO_ATIVO = process.env.NEXT_PUBLIC_PAGAMENTO_ATIVO === "true";
