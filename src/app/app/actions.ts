"use server";

import { redirect } from "next/navigation";
import { gerarPlanoDoUsuario } from "@/lib/gerador/gerar";
import { criarClienteServidor } from "@/lib/supabase/server";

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
