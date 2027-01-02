import "server-only";
import Stripe from "stripe";

let cliente: Stripe | null = null;

/** Cria o cliente do Stripe só quando for usado, para o build funcionar sem as chaves configuradas. */
export function stripe(): Stripe {
  if (!cliente) {
    const chave = process.env.STRIPE_SECRET_KEY;
    if (!chave) throw new Error("STRIPE_SECRET_KEY não configurada");
    cliente = new Stripe(chave, { appInfo: { name: "NutriX" } });
  }
  return cliente;
}

/** Opcional: produto do Stripe que agrupa as assinaturas. Sem ele, o Stripe cria um produto por plano na hora. */
export const PRODUTO_ID = process.env.STRIPE_PRODUCT_ID ?? "";
export const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
