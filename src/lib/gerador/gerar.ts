// Gera e salva o plano de 7 dias de um usuário a partir do último questionário.
// Roda só no servidor: metas e planos são gravados com o cliente administrativo
// (o usuário só pode ler os próprios, nunca escrever).

import "server-only";
import { calcularMetas } from "@/lib/nutrix/energia";
import type { DiaSemana, NivelAtividade, Objetivo, PerfilRestricoes } from "@/lib/nutrix/types";
import { criarClienteAdmin } from "@/lib/supabase/server";
import { escolherComIA } from "./ia";
import { montarPlano } from "./montar";

export async function gerarPlanoDoUsuario(userId: string): Promise<{ ok: true; planoId: string } | { ok: false; erro: string }> {
  const db = criarClienteAdmin();

  const { data: a, error: erroA } = await db
    .from("anamneses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (erroA || !a) return { ok: false, erro: "Questionário não encontrado." };

  const { data: rejeitados } = await db.from("alimentos_rejeitados").select("termo, tag").eq("user_id", userId);

  const metas = calcularMetas(
    {
      idade: a.idade,
      sexo: a.sexo,
      pesoKg: Number(a.peso_kg),
      alturaCm: Number(a.altura_cm),
      percentualGordura: a.percentual_gordura != null ? Number(a.percentual_gordura) : undefined,
    },
    a.nivel_atividade as NivelAtividade,
    a.objetivo as Objetivo,
  );

  const restricoes: PerfilRestricoes = {
    alimentosRejeitados: (rejeitados ?? []).flatMap((r) => (r.termo ? [r.termo as string] : [])),
    tagsProibidas: [...new Set((rejeitados ?? []).flatMap((r) => (r.tag ? [r.tag as string] : [])))],
    usaEGostaDeWhey: !!a.whey_usa_e_gosta,
    refeicaoLivre: a.refeicao_livre && a.refeicao_livre_dia ? { dia: a.refeicao_livre_dia as DiaSemana } : null,
  };
  const pref = (a.preferencias ?? {}) as Record<string, unknown>;
  const rotina = (a.rotina ?? {}) as Record<string, unknown>;
  const lista = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
  const preferencias = {
    proteinas: lista(pref.proteinas),
    carboidratos: lista(pref.carboidratos),
    frutas: lista(pref.frutas),
    vegetais: lista(pref.vegetais),
  };
  const refeicoesPorDia = Number(rotina.refeicoes_por_dia) || 5;

  const escolhas = await escolherComIA({
    refeicoesPorDia,
    restricoes,
    preferencias,
    objetivo: String(a.objetivo),
    rotina: {
      preparo: rotina.preparo as string | undefined,
      tempoPreparo: rotina.tempo_preparo as string | undefined,
      orcamento: rotina.orcamento as string | undefined,
    },
    favoritos: lista(pref.favoritos).join(", "),
  });

  const r = montarPlano({
    metas,
    restricoes,
    refeicoesPorDia,
    preferencias,
    refeicaoLivreQual: (rotina.refeicao_livre_qual as string | null) ?? null,
    escolhas,
  });

  // Nova meta vigente
  await db.from("metas").update({ vigente: false }).eq("user_id", userId).eq("vigente", true);
  const { data: meta, error: erroM } = await db
    .from("metas")
    .insert({
      user_id: userId,
      anamnese_id: a.id,
      tmb: metas.tmb,
      get: metas.get,
      formula_tmb: metas.formulaTmb,
      kcal: metas.kcal,
      proteina_g: metas.proteinaG,
      carboidrato_g: metas.carboidratoG,
      gordura_g: metas.gorduraG,
      fibra_g: metas.fibraG,
      agua_ml: metas.aguaMl,
      peso_referencia_kg: metas.pesoReferenciaKg,
      ajuste_calorico_pct: metas.ajusteCaloricoPct,
      avisos: metas.avisos,
      motivo: "inicial",
    })
    .select("id")
    .single();
  if (erroM || !meta) {
    console.error("metas", erroM);
    return { ok: false, erro: "Não foi possível salvar as metas." };
  }

  // O plano é entregue na hora; a equipe revisa depois e corrige se precisar.
  await db
    .from("planos")
    .update({ status: "arquivado", arquivado_em: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("status", "ativo");
  const { data: plano, error: erroP } = await db
    .from("planos")
    .insert({
      user_id: userId,
      meta_id: meta.id,
      status: "ativo",
      ativado_em: new Date().toISOString(),
      conteudo: { ...r.plano, origem: r.origem, refeicoesPorDia, aguaMl: metas.aguaMl, fibraG: metas.fibraG },
      validacao: { ok: r.validacao.ok, erros: r.validacao.erros, avisos: r.validacao.avisos },
    })
    .select("id")
    .single();
  if (erroP || !plano) {
    console.error("planos", erroP);
    return { ok: false, erro: "Não foi possível salvar o plano." };
  }
  return { ok: true, planoId: plano.id };
}
