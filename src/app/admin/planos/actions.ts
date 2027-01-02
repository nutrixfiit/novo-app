"use server";

import { revalidatePath } from "next/cache";
import { lerPreco } from "@/lib/ofertas/padrao";
import { criarClienteAdmin, criarClienteServidor } from "@/lib/supabase/server";

export type Resposta = { ok: boolean; texto: string } | null;

export async function ehAdmin(): Promise<boolean> {
  const sb = await criarClienteServidor();
  const { data } = await sb.auth.getUser();
  if (!data.user) return false;
  const { data: perfil } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return perfil?.role === "admin";
}

export async function salvarOferta(_: Resposta, form: FormData): Promise<Resposta> {
  if (!(await ehAdmin())) return { ok: false, texto: "Sua conta não tem permissão para alterar planos." };
  const id = String(form.get("id"));
  const nome = String(form.get("nome") ?? "").trim().slice(0, 40);
  const resumo = String(form.get("resumo") ?? "").trim().slice(0, 120);
  const preco = lerPreco(String(form.get("preco") ?? ""));
  const recursos = String(form.get("recursos") ?? "").split("\n").map((r) => r.trim().slice(0, 120)).filter(Boolean).slice(0, 12);
  if (!nome) return { ok: false, texto: "Escreva o nome do plano." };
  if (preco == null) return { ok: false, texto: "Preço inválido. Use o formato 49,90." };

  const admin = criarClienteAdmin();
  const destaque = form.get("destaque") === "on";
  const { data, error } = await admin
    .from("ofertas")
    .update({ nome, resumo, preco_centavos: preco, recursos, destaque, ativo: form.get("ativo") === "on", atualizado_em: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) return { ok: false, texto: "Não foi possível salvar. Tente de novo." };
  // Só um plano em destaque por vez.
  if (destaque) await admin.from("ofertas").update({ destaque: false }).neq("id", id);
  revalidatePath("/");
  revalidatePath("/admin/planos");
  return { ok: true, texto: "Salvo. A página de vendas já mostra o novo valor." };
}
