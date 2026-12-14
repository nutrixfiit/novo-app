import "server-only";
import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  appInfo: { name: "NutriX" },
});

export const PRECO_MENSAL_ID = process.env.STRIPE_PRICE_ID ?? "";
export const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
