"use server";

import { redirect } from "next/navigation";
import { gerarPlanoDoUsuario } from "@/lib/gerador/gerar";
import { alimentosPermitidos } from "@/lib/gerador/montar";
import { restricoesDoUsuario } from "@/lib/gerador/restricoes";
import { aplicarDesfazer, aplicarTroca, substitutosPara, type DiaSalvo, type PedidoTroca } from "@/lib/gerador/substituir";
import { criarClienteAdmin, criarClienteServidor } from "@/lib/supabase/server";

/** Monta (ou remonta) o plano a partir do último questionário. */
export async function montarMeuPlano() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");
  const r = await gerarPlanoDoUsuario(user.id).catch(() => ({ ok: false as const }));
  redirect(r.ok ? "/app?questionario=ok" : "/app?questionario=erro");
}

export type ResultadoTroca = { ok: true; dias: DiaSalvo[]; trocas: number } | { ok: false; erro: string };

const inteiro = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;

/** Lê o plano ativo do próprio usuário (RLS garante que é dele). */
async function planoAtivo() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: plano } = await supabase.from("planos").select("id, conteudo").eq("user_id", user.id).eq("status", "ativo").maybeSingle();
  if (!plano) return null;
  return { supabase, user, plano: plano as { id: string; conteudo: { dias: DiaSalvo[] } & Record<string, unknown> } };
}

async function salvar(userId: string, planoId: string, conteudo: Record<string, unknown>): Promise<boolean> {
  // O usuário só lê planos; a gravação passa pelo servidor depois das conferências acima.
  const { error } = await criarClienteAdmin().from("planos").update({ conteudo }).eq("id", planoId).eq("user_id", userId).eq("status", "ativo");
  if (error) console.error("salvar troca", error);
  return !error;
}

/** Troca um alimento do plano e recalcula as quantidades da refeição (mantendo as calorias). */
export async function trocarAlimento(p: PedidoTroca): Promise<ResultadoTroca> {
  if (!inteiro(p?.dia, 7) || !inteiro(p.refeicao, 10) || !inteiro(p.opcao, 1) || !inteiro(p.item, 20) || typeof p.novoId !== "string")
    return { ok: false, erro: "Pedido inválido." };
  const atual = await planoAtivo();
  if (!atual) return { ok: false, erro: "Plano não encontrado. Entre de novo." };
  const { supabase, user, plano } = atual;

  const restricoes = await restricoesDoUsuario(supabase, user.id);
  if (!restricoes) return { ok: false, erro: "Questionário não encontrado." };
  const permitidos = new Set(alimentosPermitidos(restricoes).map((i) => i.alimento.id));

  const ref = plano.conteudo.dias.find((d) => d.dia === p.dia)?.refeicoes[p.refeicao];
  const op = ref?.opcoes[p.opcao];
  const item = op?.itens[p.item];
  if (!ref || !op || !item) return { ok: false, erro: "Refeição não encontrada." };
  const ok = substitutosPara(item.alimentoId, ref.nome, op.itens.map((i) => i.alimentoId), permitidos).some((i) => i.alimento.id === p.novoId);
  if (!ok) return { ok: false, erro: "Esse alimento não pode entrar nesta refeição." };

  const r = aplicarTroca(plano.conteudo.dias, { ...p, semana: !!p.semana });
  if (!r.trocas) return { ok: false, erro: "Nada para trocar." };
  if (!(await salvar(user.id, plano.id, { ...plano.conteudo, dias: r.dias }))) return { ok: false, erro: "Não foi possível salvar agora." };
  return { ok: true, dias: r.dias, trocas: r.trocas };
}

/** Volta uma opção de refeição para os alimentos originais do plano. */
export async function desfazerTrocas(dia: number, refeicao: number, opcao: number): Promise<ResultadoTroca> {
  if (!inteiro(dia, 7) || !inteiro(refeicao, 10) || !inteiro(opcao, 1)) return { ok: false, erro: "Pedido inválido." };
  const atual = await planoAtivo();
  if (!atual) return { ok: false, erro: "Plano não encontrado. Entre de novo." };
  const { user, plano } = atual;
  const dias = aplicarDesfazer(plano.conteudo.dias, dia, refeicao, opcao);
  if (!(await salvar(user.id, plano.id, { ...plano.conteudo, dias }))) return { ok: false, erro: "Não foi possível salvar agora." };
  return { ok: true, dias, trocas: 1 };
}
