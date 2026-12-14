import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { criarClienteAdmin } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

const idDe = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));

async function salvarAssinatura(sub: Stripe.Subscription, userIdFallback?: string | null) {
  const admin = criarClienteAdmin();
  const clienteId = idDe(sub.customer);
  let userId = sub.metadata?.user_id || userIdFallback || null;
  if (!userId && clienteId) {
    const { data } = await admin.from("assinaturas").select("user_id").eq("cliente_id", clienteId).maybeSingle();
    userId = data?.user_id ?? null;
  }
  if (!userId) throw new Error(`Assinatura ${sub.id} sem usuário associado`);

  const item = sub.items.data[0];
  const fim = item?.current_period_end;
  const { error } = await admin.from("assinaturas").upsert({
    user_id: userId,
    provedor: "stripe",
    cliente_id: clienteId,
    assinatura_id: sub.id,
    status: sub.status,
    valor_centavos: item?.price?.unit_amount ?? null,
    moeda: item?.price?.currency ?? null,
    periodo_fim: fim ? new Date(fim * 1000).toISOString() : null,
    cancela_no_fim: sub.cancel_at_period_end || sub.cancel_at != null,
    atualizado_em: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function POST(request: NextRequest) {
  const assinatura = request.headers.get("stripe-signature");
  const corpo = await request.text();
  let evento: Stripe.Event;
  try {
    evento = stripe().webhooks.constructEvent(corpo, assinatura ?? "", process.env.STRIPE_WEBHOOK_SECRET ?? "");
  } catch {
    return NextResponse.json({ erro: "assinatura inválida" }, { status: 400 });
  }

  const admin = criarClienteAdmin();
  // Idempotência: o Stripe pode reenviar o mesmo evento.
  const { error: duplicado } = await admin.from("eventos_pagamento").insert({ id: evento.id, tipo: evento.type });
  if (duplicado) {
    if (duplicado.code === "23505") return NextResponse.json({ ok: true, repetido: true });
    return NextResponse.json({ erro: "falha ao registrar evento" }, { status: 500 });
  }

  try {
    switch (evento.type) {
      case "checkout.session.completed": {
        const sessao = evento.data.object;
        const subId = idDe(sessao.subscription);
        if (sessao.mode === "subscription" && subId) {
          const sub = await stripe().subscriptions.retrieve(subId);
          await salvarAssinatura(sub, sessao.client_reference_id);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await salvarAssinatura(evento.data.object);
        break;
      default:
        break;
    }
  } catch (e) {
    // Libera o evento para o Stripe tentar de novo.
    await admin.from("eventos_pagamento").delete().eq("id", evento.id);
    console.error("Webhook Stripe falhou", evento.type, e);
    return NextResponse.json({ erro: "falha ao processar" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
