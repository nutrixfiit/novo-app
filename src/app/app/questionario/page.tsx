import { redirect } from "next/navigation";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { criarClienteServidor } from "@/lib/supabase/server";
import CascaQuestionario from "./Casca";

export const metadata = { title: "Questionário | NutriX" };
// Ao enviar, o plano é montado na hora (IA + cálculo), o que pode levar alguns segundos.
export const maxDuration = 60;

export default async function PaginaQuestionario() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?depois=/app/questionario");

  const [{ data: ativa }, { data: perfil }] = await Promise.all([
    supabase.rpc("assinatura_ativa"),
    supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
  ]);
  if (PAGAMENTO_ATIVO && !ativa) redirect("/assinar");

  return <CascaQuestionario nome={perfil?.nome ?? ""} />;
}

