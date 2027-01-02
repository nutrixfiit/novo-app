"use server";

import { redirect } from "next/navigation";
import { criarClienteAdmin, criarClienteServidor } from "@/lib/supabase/server";
import { buscarOfertas } from "@/lib/ofertas/buscar";
import { PRODUTO_ID, stripe, URL_SITE } from "@/lib/stripe";

/**
 * Cria a sessão de pagamento do Stripe para o plano escolhido e leva o usuário até ela.
 * O valor sai da mesma tabela que a página mostra, então o preço exibido é sempre o cobrado.
 */
export async function iniciarAssinatura(form: FormData) {
  const id = String(form.get("plano") ?? "");
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/entrar?modo=cadastrar&depois=${encodeURIComponent(`/assinar?plano=${id}`)}`);

  const { data: ativa } = await supabase.rpc("assinatura_ativa");
  if (ativa) redirect("/app"); // evita assinar duas vezes
  const oferta = (await buscarOfertas()).find((o) => o.id === id);
  if (!oferta) redirect("/assinar");

  const admin = criarClienteAdmin();
  const { data: atual } = await admin.from("assinaturas").select("cliente_id").eq("user_id", user.id).maybeSingle();

  const sessao = await stripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "brl",
          unit_amount: oferta.precoCentavos,
          recurring: { interval: oferta.intervalo, interval_count: oferta.intervaloQtd },
          ...(PRODUTO_ID ? { product: PRODUTO_ID } : { product_data: { name: `NutriX ${oferta.nome}` } }),
        },
      },
    ],
    client_reference_id: user.id,
    ...(atual?.cliente_id ? { customer: atual.cliente_id } : { customer_email: user.email }),
    subscription_data: { metadata: { user_id: user.id, oferta: oferta.id } },
    metadata: { user_id: user.id, oferta: oferta.id },
    locale: "pt-BR",
    allow_promotion_codes: true,
    success_url: `${URL_SITE}/app?assinatura=ok`,
    cancel_url: `${URL_SITE}/assinar?plano=${oferta.id}&cancelado=1`,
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
