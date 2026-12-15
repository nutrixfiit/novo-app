import Link from "next/link";
import { redirect } from "next/navigation";
import { infoItem, textoMedida } from "@/lib/gerador/catalogo";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { NOMES_DIAS, type DiaSemana, type PlanoAlimentar } from "@/lib/nutrix/types";
import { criarClienteServidor } from "@/lib/supabase/server";
import { abrirPortal } from "../assinar/actions";
import { montarMeuPlano } from "./actions";
import Cardapio, { type DiaVisivel } from "./Cardapio";

export const metadata = { title: "Meu plano | NutriX" };
export const maxDuration = 60;

const dataBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

function diaDeHoje(): number {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })).getDay();
  return d === 0 ? 7 : d;
}

function paraTela(plano: PlanoAlimentar): DiaVisivel[] {
  return plano.dias.map((d) => ({
    dia: d.dia,
    nome: NOMES_DIAS[d.dia as DiaSemana],
    refeicoes: d.refeicoes.map((r) => ({
      nome: r.nome,
      livre: !!r.livre,
      opcoes: r.opcoes.map((o) => ({
        itens: o.itens.map((it) => {
          const info = infoItem(it.alimentoId);
          return {
            nome: info?.nome ?? it.alimentoId,
            gramas: it.gramas,
            medida: info ? textoMedida(it.gramas, info.medida) : null,
          };
        }),
        kcal: o.declarado?.kcal ?? 0,
        proteinaG: o.declarado?.proteinaG ?? 0,
        carboidratoG: o.declarado?.carboidratoG ?? 0,
        gorduraG: o.declarado?.gorduraG ?? 0,
      })),
    })),
  }));
}

export default async function AreaDoUsuario({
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

  const [{ data: perfil }, { data: assinatura }, { data: ativa }, { data: ultimaAnamnese }, { data: plano }, { data: meta }] =
    await Promise.all([
      supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
      supabase.from("assinaturas").select("status, periodo_fim, cancela_no_fim").eq("user_id", user.id).maybeSingle(),
      supabase.rpc("assinatura_ativa"),
      supabase.from("anamneses").select("created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("planos").select("id, conteudo, created_at").eq("user_id", user.id).eq("status", "ativo").maybeSingle(),
      supabase.from("metas").select("kcal, proteina_g, carboidrato_g, gordura_g, fibra_g, agua_ml").eq("user_id", user.id).eq("vigente", true).maybeSingle(),
    ]);

  // Com a cobrança ligada, só assinantes entram. Logo após o pagamento o webhook pode levar alguns segundos.
  if (PAGAMENTO_ATIVO && !ativa && retorno !== "ok") redirect("/assinar");
  // Primeiro acesso: direto para o questionário.
  if (!ultimaAnamnese && !(PAGAMENTO_ATIVO && !ativa)) redirect("/app/questionario");

  const primeiroNome = perfil?.nome?.split(" ")[0];

  return (
    <div className="min-h-screen bg-[#f7f6f2]">
      <header className="bg-zinc-950">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/" aria-label="Início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-6 w-auto" />
          </Link>
          <form action="/auth/sair" method="post">
            <button className="text-sm text-zinc-300 hover:text-white">Sair</button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Seu plano</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">Olá{primeiroNome ? `, ${primeiroNome}` : ""}!</h1>
          </div>
          <Link href="/app/questionario" className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-700 hover:bg-white">
            Atualizar meu questionário
          </Link>
        </div>

        {PAGAMENTO_ATIVO && !ativa && retorno === "ok" && (
          <p className="rounded-2xl bg-emerald-50 p-5 text-emerald-800">
            Pagamento recebido! Estamos confirmando sua assinatura. Atualize a página em alguns segundos.
          </p>
        )}
        {questionario === "ok" && plano && (
          <p className="rounded-2xl bg-emerald-50 p-4 text-emerald-800">
            Pronto! Seu plano de 7 dias foi montado com as suas respostas. A equipe de nutricionistas revisa o plano e, se
            precisar de algum ajuste, você é avisado.
          </p>
        )}
        {questionario === "erro" && !plano && (
          <p className="rounded-2xl bg-amber-50 p-4 text-amber-800">
            Suas respostas foram salvas, mas não conseguimos montar o plano agora. Tente de novo no botão abaixo.
          </p>
        )}

        {meta && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              ["Calorias", `${meta.kcal.toLocaleString("pt-BR")} kcal`],
              ["Proteínas", `${meta.proteina_g} g`],
              ["Carboidratos", `${meta.carboidrato_g} g`],
              ["Gorduras", `${meta.gordura_g} g`],
              ["Água", `${(meta.agua_ml / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} L`],
            ].map(([rotulo, valor]) => (
              <div key={rotulo} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-100">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{rotulo}</p>
                <p className="mt-1 text-xl font-bold text-zinc-900">{valor}</p>
                <p className="text-xs text-zinc-400">meta do dia</p>
              </div>
            ))}
          </section>
        )}

        {plano ? (
          <section className="rounded-3xl bg-white/60 p-5 ring-1 ring-zinc-200 sm:p-7">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold text-zinc-900">Cardápio da semana</h2>
              <p className="text-xs text-zinc-500">
                Montado em {dataBR(plano.created_at)} · 2 opções equivalentes por refeição · valores da tabela TACO
              </p>
            </div>
            <Cardapio dias={paraTela(plano.conteudo as PlanoAlimentar)} hoje={diaDeHoje()} />
            <p className="mt-6 text-xs text-zinc-500">
              As medidas caseiras são aproximadas: o que vale é o peso em gramas. Legumes e verduras podem ser comidos à
              vontade além da porção indicada.
            </p>
          </section>
        ) : (
          ultimaAnamnese && (
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold">Seu cardápio de 7 dias</h2>
              <p className="mt-2 text-zinc-600">
                Você respondeu o questionário em {dataBR(ultimaAnamnese.created_at)}. Clique abaixo para montar o seu plano.
              </p>
              <form action={montarMeuPlano} className="mt-4">
                <button className="rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700">
                  Montar meu plano
                </button>
              </form>
            </section>
          )
        )}

        {PAGAMENTO_ATIVO && (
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
        )}
      </main>
    </div>
  );
}
