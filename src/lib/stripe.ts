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

export const PRECO_MENSAL_ID = process.env.STRIPE_PRICE_ID ?? "";
export const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
