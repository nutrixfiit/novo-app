// Restrições do usuário (último questionário + alimentos rejeitados), no formato do motor.

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { DiaSemana, PerfilRestricoes } from "@/lib/nutrix/types";

export async function restricoesDoUsuario(db: SupabaseClient, userId: string): Promise<PerfilRestricoes | null> {
  const [{ data: a }, { data: rejeitados }] = await Promise.all([
    db
      .from("anamneses")
      .select("whey_usa_e_gosta, refeicao_livre, refeicao_livre_dia")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    db.from("alimentos_rejeitados").select("termo, tag").eq("user_id", userId),
  ]);
  if (!a) return null;
  return {
    alimentosRejeitados: (rejeitados ?? []).flatMap((r) => (r.termo ? [r.termo as string] : [])),
    tagsProibidas: [...new Set((rejeitados ?? []).flatMap((r) => (r.tag ? [r.tag as string] : [])))],
    usaEGostaDeWhey: !!a.whey_usa_e_gosta,
    refeicaoLivre: a.refeicao_livre && a.refeicao_livre_dia ? { dia: a.refeicao_livre_dia as DiaSemana } : null,
  };
}
