"use server";

import { redirect } from "next/navigation";
import { criarClienteAdmin, criarClienteServidor } from "@/lib/supabase/server";
import { PRECO_MENSAL_ID, stripe, URL_SITE } from "@/lib/stripe";

/** Cria a sessão de pagamento do Stripe (assinatura mensal) e leva o usuário até ela. */
export async function iniciarAssinatura() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?depois=/assinar");

  const admin = criarClienteAdmin();
  const { data: atual } = await admin.from("assinaturas").select("cliente_id").eq("user_id", user.id).maybeSingle();

  const sessao = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: PRECO_MENSAL_ID, quantity: 1 }],
    client_reference_id: user.id,
    ...(atual?.cliente_id ? { customer: atual.cliente_id } : { customer_email: user.email }),
    subscription_data: { metadata: { user_id: user.id } },
    metadata: { user_id: user.id },
    locale: "pt-BR",
    allow_promotion_codes: true,
    success_url: `${URL_SITE}/app?assinatura=ok`,
    cancel_url: `${URL_SITE}/assinar?cancelado=1`,
  });

  if (!sessao.url) throw new Error("Não foi possível abrir o pagamento.");
  redirect(sessao.url);
}

/** Abre o portal do Stripe para trocar cartão, ver faturas ou cancelar. */
export async function abrirPortal() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");

  const { data } = await supabase.from("assinaturas").select("cliente_id").eq("user_id", user.id).maybeSingle();
  if (!data?.cliente_id) redirect("/assinar");

  const portal = await stripe().billingPortal.sessions.create({
    customer: data.cliente_id,
    return_url: `${URL_SITE}/app`,
  });
  redirect(portal.url);
}
