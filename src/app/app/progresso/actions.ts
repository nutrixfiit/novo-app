"use server";

import { revalidatePath } from "next/cache";
import { PARAMETROS } from "@/lib/nutrix/energia";
import type { Objetivo, Sexo } from "@/lib/nutrix/types";
import type { Pesagem } from "@/lib/nutrix/adaptacao";
import type { DiaSalvo } from "@/lib/gerador/substituir";
import { avaliarCheckin, MAX_FOTOS, MEDIDAS, mensagemParaUsuario, reescalarPlano, type ChaveMedida } from "@/lib/progresso/ajustar";
import { criarClienteAdmin, criarClienteServidor } from "@/lib/supabase/server";

export interface DadosCheckin {
  pesoKg: number;
  /** 0 a 1: quanto do plano a pessoa conseguiu seguir na semana. */
  adesao: number;
  medidas: Partial<Record<ChaveMedida, number>>;
  dificuldades: string;
  /** Caminhos das fotos já enviadas ao bucket "progresso". */
  fotos: string[];
}

export type ResultadoCheckin =
  | { ok: true; acao: string; mensagem: string; ajustado: boolean; kcalAntes: number | null; kcalDepois: number | null }
  | { ok: false; erro: string };

const LIMITES_MEDIDAS: Record<ChaveMedida, [number, number]> = {
  cinturaCm: [40, 250],
  abdomenCm: [40, 250],
  quadrilCm: [50, 250],
  bracoCm: [15, 80],
  coxaCm: [25, 120],
};

function hojeSP(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}
const dataSP = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

export async function salvarCheckin(d: DadosCheckin): Promise<ResultadoCheckin> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: "Sua sessão expirou. Entre de novo." };

  // Conferências -------------------------------------------------------------
  const peso = Number(d?.pesoKg);
  if (!Number.isFinite(peso) || peso < 30 || peso > 300) return { ok: false, erro: "Informe um peso entre 30 e 300 kg." };
  const adesao = Number(d.adesao);
  if (!Number.isFinite(adesao) || adesao < 0 || adesao > 1) return { ok: false, erro: "Conte quanto do plano você seguiu." };
  const medidas: Record<string, number> = {};
  for (const [k] of MEDIDAS) {
    const v = d.medidas?.[k];
    if (v == null || (v as unknown) === "") continue;
    const n = Number(v);
    const [min, max] = LIMITES_MEDIDAS[k];
    if (!Number.isFinite(n) || n < min || n > max) return { ok: false, erro: "Confira as medidas: algum valor parece fora do normal." };
    medidas[k] = Math.round(n * 10) / 10;
  }
  const fotos = Array.isArray(d.fotos) ? d.fotos : [];
  const padrao = new RegExp(`^${user.id}/[a-z0-9-]+\\.(jpg|jpeg|png|webp)$`);
  if (fotos.length > MAX_FOTOS || !fotos.every((f) => typeof f === "string" && padrao.test(f))) return { ok: false, erro: "Fotos inválidas." };
  const dificuldades = typeof d.dificuldades === "string" ? d.dificuldades.trim().slice(0, 500) : "";

  const hoje = hojeSP();

  // Se já houve check-in hoje, as fotos antigas que saíram são apagadas.
  const { data: anterior } = await supabase.from("avaliacoes").select("fotos").eq("user_id", user.id).eq("data", hoje).maybeSingle();
  const sobras = ((anterior?.fotos ?? []) as string[]).filter((f) => !fotos.includes(f));

  const { data: avaliacao, error: erroA } = await supabase
    .from("avaliacoes")
    .upsert(
      {
        user_id: user.id,
        data: hoje,
        peso_kg: peso,
        circunferencia_abdominal_cm: medidas.abdomenCm ?? null,
        medidas,
        adesao,
        dificuldades: dificuldades || null,
        fotos,
      },
      { onConflict: "user_id,data" },
    )
    .select("id")
    .single();
  if (erroA || !avaliacao) {
    console.error("check-in", erroA);
    return { ok: false, erro: "Não foi possível salvar agora. Tente de novo." };
  }
  if (sobras.length) await supabase.storage.from("progresso").remove(sobras);

  // Ajuste do plano ------------------------------------------------------------
  const db = criarClienteAdmin();
  const [{ data: meta }, { data: anamnese }, { data: plano }] = await Promise.all([
    db
      .from("metas")
      .select("*")
      .eq("user_id", user.id)
      .eq("vigente", true)
      .maybeSingle(),
    db
      .from("anamneses")
      .select("objetivo, sexo, peso_kg, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    db.from("planos").select("id, conteudo").eq("user_id", user.id).eq("status", "ativo").maybeSingle(),
  ]);

  revalidatePath("/app/progresso");
  revalidatePath("/app");

  if (!meta || !anamnese || !plano)
    return { ok: true, acao: "sem_plano", mensagem: "Check-in salvo! Assim que o seu plano estiver pronto, ele passa a ser ajustado pelos seus check-ins.", ajustado: false, kcalAntes: null, kcalDepois: null };

  // Pesagens desde a meta atual (é o efeito dela que estamos medindo).
  const inicioMeta = dataSP(meta.created_at);
  const { data: avs } = await db
    .from("avaliacoes")
    .select("data, peso_kg")
    .eq("user_id", user.id)
    .gte("data", inicioMeta)
    .not("peso_kg", "is", null)
    .order("data");
  const pesagens: Pesagem[] = (avs ?? []).map((a) => ({ data: a.data as string, pesoKg: Number(a.peso_kg) }));
  const dataQuestionario = dataSP(anamnese.created_at);
  if (meta.motivo === "inicial" && dataQuestionario <= inicioMeta && !pesagens.some((p) => p.data === dataQuestionario))
    pesagens.unshift({ data: dataQuestionario, pesoKg: Number(anamnese.peso_kg) });

  const metaAtual = {
    kcal: meta.kcal as number,
    proteinaG: meta.proteina_g as number,
    carboidratoG: meta.carboidrato_g as number,
    gorduraG: meta.gordura_g as number,
    fibraG: meta.fibra_g as number,
  };
  const r = avaliarCheckin({
    objetivo: anamnese.objetivo as Objetivo,
    meta: metaAtual,
    pisoKcal: Math.max(PARAMETROS.pisoKcal[anamnese.sexo as Sexo], meta.tmb as number),
    pesagens,
    adesao,
    ultimoAjuste: meta.motivo === "adaptacao" ? inicioMeta : null,
    hoje,
  });

  let ajustado = false;
  if (r.novaMeta) {
    const conteudo = plano.conteudo as { dias: DiaSalvo[] } & Record<string, unknown>;
    const dias = reescalarPlano(conteudo.dias, metaAtual, r.novaMeta);

    await db.from("metas").update({ vigente: false }).eq("id", meta.id);
    const { data: nova, error: erroM } = await db
      .from("metas")
      .insert({
        user_id: user.id,
        anamnese_id: meta.anamnese_id,
        tmb: meta.tmb,
        get: meta.get,
        formula_tmb: meta.formula_tmb,
        kcal: r.novaMeta.kcal,
        proteina_g: r.novaMeta.proteinaG,
        carboidrato_g: r.novaMeta.carboidratoG,
        gordura_g: r.novaMeta.gorduraG,
        fibra_g: r.novaMeta.fibraG,
        agua_ml: meta.agua_ml,
        peso_referencia_kg: meta.peso_referencia_kg,
        ajuste_calorico_pct: meta.get ? Math.round((r.novaMeta.kcal / (meta.get as number) - 1) * 1000) / 1000 : meta.ajuste_calorico_pct,
        avisos: meta.avisos,
        motivo: "adaptacao",
      })
      .select("id")
      .single();
    if (erroM || !nova) {
      console.error("check-in: nova meta", erroM);
      await db.from("metas").update({ vigente: true }).eq("id", meta.id);
    } else {
      const { error: erroP } = await db
        .from("planos")
        .update({ conteudo: { ...conteudo, dias }, meta_id: nova.id })
        .eq("id", plano.id)
        .eq("status", "ativo");
      if (erroP) console.error("check-in: plano", erroP);
      ajustado = !erroP;
      await Promise.all([
        db.from("adaptacoes").insert({
          user_id: user.id,
          meta_anterior_id: meta.id,
          meta_nova_id: nova.id,
          acao: r.decisao.acao,
          decisao: { ...r.decisao, kcalAntes: metaAtual.kcal, pesagens, adesao, avaliacao_id: avaliacao.id },
        }),
        db.from("avaliacoes").update({ plano_ajustado: true }).eq("id", avaliacao.id),
      ]);
    }
  } else {
    await db.from("adaptacoes").insert({
      user_id: user.id,
      meta_anterior_id: meta.id,
      meta_nova_id: meta.id,
      acao: r.decisao.acao,
      decisao: { ...r.decisao, kcalAntes: metaAtual.kcal, pesagens, adesao, avaliacao_id: avaliacao.id },
    });
  }

  return {
    ok: true,
    acao: r.decisao.acao,
    mensagem: ajustado || !r.novaMeta ? mensagemParaUsuario(r.decisao, metaAtual.kcal) : "Check-in salvo! Não conseguimos ajustar o plano agora; tentaremos no próximo check-in.",
    ajustado,
    kcalAntes: metaAtual.kcal,
    kcalDepois: ajustado ? r.novaMeta!.kcal : metaAtual.kcal,
  };
}

/** Apaga uma foto de progresso (do armazenamento e do check-in). */
export async function apagarFoto(caminho: string): Promise<{ ok: boolean }> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || typeof caminho !== "string" || !caminho.startsWith(`${user.id}/`)) return { ok: false };
  const { data: av } = await supabase.from("avaliacoes").select("id, fotos").eq("user_id", user.id).contains("fotos", [caminho]).maybeSingle();
  await supabase.storage.from("progresso").remove([caminho]);
  if (av) await supabase.from("avaliacoes").update({ fotos: (av.fotos as string[]).filter((f) => f !== caminho) }).eq("id", av.id);
  revalidatePath("/app/progresso");
  return { ok: true };
}
