import Link from "next/link";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { abrirPortal } from "../assinar/actions";

export const metadata = { title: "Minha área | NutriX" };

const dataBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

export default async function AreaDoAssinante({
  searchParams,
}: {
  searchParams: Promise<{ assinatura?: string; questionario?: string }>;
}) {
  const { assinatura: retorno, questionario } = await searchParams;
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");

  const [{ data: perfil }, { data: assinatura }, { data: ativa }, { data: ultimaAnamnese }] = await Promise.all([
    supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
    supabase.from("assinaturas").select("status, periodo_fim, cancela_no_fim").eq("user_id", user.id).maybeSingle(),
    supabase.rpc("assinatura_ativa"),
    supabase.from("anamneses").select("created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  // Logo após o pagamento o webhook pode levar alguns segundos para chegar.
  if (!ativa && retorno !== "ok") redirect("/assinar");

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-100 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Nutri<span className="text-emerald-600">X</span>
          </Link>
          <form action="/auth/sair" method="post">
            <button className="text-sm text-zinc-600 hover:text-zinc-900">Sair</button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-5 py-10">
        <h1 className="text-3xl font-bold">Olá{perfil?.nome ? `, ${perfil.nome}` : ""}!</h1>

        {!ativa && retorno === "ok" ? (
          <p className="rounded-2xl bg-emerald-50 p-5 text-emerald-800">
            Pagamento recebido! Estamos confirmando sua assinatura. Atualize a página em alguns segundos.
          </p>
        ) : (
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Seu plano alimentar</h2>
            {questionario === "ok" && (
              <p className="mt-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
                Questionário recebido! Agora a NutriX calcula suas metas e monta seu plano de 7 dias, que passa pela
                revisão do nutricionista antes de ser liberado.
              </p>
            )}
            {ultimaAnamnese ? (
              <p className="mt-2 text-zinc-600">
                Você respondeu o questionário em {dataBR(ultimaAnamnese.created_at)}. Seu cardápio de 7 dias aparece aqui
                assim que for aprovado.
              </p>
            ) : (
              <p className="mt-2 text-zinc-600">
                Para montar seu cardápio de 7 dias, primeiro precisamos conhecer você. Leva uns 5 minutos.
              </p>
            )}
            <Link
              href="/app/questionario"
              className="mt-4 inline-flex rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              {ultimaAnamnese ? "Atualizar meu questionário" : "Responder o questionário"}
            </Link>
          </section>
        )}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Assinatura</h2>
          {assinatura ? (
            <p className="mt-2 text-zinc-600">
              {assinatura.cancela_no_fim ? "Cancelada. Acesso garantido até " : "Ativa. Próxima cobrança em "}
              {assinatura.periodo_fim ? dataBR(assinatura.periodo_fim) : "breve"}.
            </p>
          ) : (
            <p className="mt-2 text-zinc-600">Confirmando pagamento...</p>
          )}
          {assinatura && (
            <form action={abrirPortal} className="mt-4">
              <button className="rounded-full border border-zinc-200 px-5 py-2 text-sm font-medium hover:bg-zinc-50">
                Gerenciar assinatura (cartão, faturas, cancelar)
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
