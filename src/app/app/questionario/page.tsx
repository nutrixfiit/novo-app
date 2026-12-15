import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import CascaQuestionario from "./Casca";

export const metadata = { title: "Questionário | NutriX" };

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
  if (!ativa) redirect("/assinar");

  return <CascaQuestionario nome={perfil?.nome ?? ""} />;
}

