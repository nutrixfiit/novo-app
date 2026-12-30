import { redirect } from "next/navigation";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { criarClienteServidor } from "@/lib/supabase/server";
import Conversa from "./Conversa";

export const metadata = { title: "Luna | NutriX" };

export default async function PaginaLuna() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?depois=/app/luna");

  const [{ data: perfil }, { data: ativa }, { data: mensagens }] = await Promise.all([
    supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
    supabase.rpc("assinatura_ativa"),
    supabase.from("luna_mensagens").select("id, papel, conteudo").eq("user_id", user.id).order("id", { ascending: false }).limit(20),
  ]);
  if (PAGAMENTO_ATIVO && !ativa) redirect("/assinar");

  return (
    <Conversa
      nome={perfil?.nome?.split(" ")[0]}
      anteriores={(mensagens ?? []).reverse().map((m) => ({ eu: m.papel === "user", texto: m.conteudo as string }))}
    />
  );
}
