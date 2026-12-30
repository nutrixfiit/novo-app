import Link from "next/link";
import { redirect } from "next/navigation";
import "@fontsource/inter/800.css";
import { ArrowRight, ClipboardList } from "lucide-react";
import Efeitos from "@/components/cinema/Efeitos";
import Fundo from "@/components/cinema/Fundo";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { alimentosPermitidos } from "@/lib/gerador/montar";
import { restricoesDoUsuario } from "@/lib/gerador/restricoes";
import type { DiaSalvo } from "@/lib/gerador/substituir";
import { NIVEIS_ATIVIDADE, OBJETIVOS } from "@/lib/questionario/esquema";
import { criarClienteServidor } from "@/lib/supabase/server";
import { abrirPortal } from "../assinar/actions";
import { desfazerTrocas, montarMeuPlano, trocarAlimento } from "./actions";
import { horariosSugeridos } from "./painel/conteudo";
import Painel from "./painel/Painel";

export const metadata = { title: "Meu plano | NutriX" };
export const maxDuration = 60;

const dataBR = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

function diaDeHoje(): number {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })).getDay();
  return d === 0 ? 7 : d;
}

/** Datas (AAAA-MM-DD) de segunda a domingo da semana atual, no horário de São Paulo. */
function datasDaSemana(): string[] {
  const hoje = Date.parse(new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }));
  const segunda = hoje - (diaDeHoje() - 1) * 86_400_000;
  return Array.from({ length: 7 }, (_, i) => new Date(segunda + i * 86_400_000).toISOString().slice(0, 10));
}

function Aviso({ tipo, children }: { tipo: "ok" | "atencao"; children: React.ReactNode }) {
  return (
    <p
      className={`rounded-2xl border p-4 text-sm leading-relaxed ${
        tipo === "ok" ? "border-nx-verde/25 bg-nx-noite/80 text-zinc-200 backdrop-blur" : "border-amber-300/30 bg-amber-300/[0.06] text-amber-100"
      }`}
    >
      {children}
    </p>
  );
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

  const [{ data: perfil }, { data: assinatura }, { data: ativa }, { data: anamnese }, { data: plano }, { data: meta }, restricoes, { data: ultimoCheckin }] = await Promise.all([
    supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
    supabase.from("assinaturas").select("status, periodo_fim, cancela_no_fim").eq("user_id", user.id).maybeSingle(),
    supabase.rpc("assinatura_ativa"),
    supabase
      .from("anamneses")
      .select("created_at, sexo, idade, peso_kg, altura_cm, objetivo, nivel_atividade, rotina, suplementos, whey_usa_e_gosta, refeicao_livre, refeicao_livre_dia")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("planos").select("id, conteudo, created_at").eq("user_id", user.id).eq("status", "ativo").maybeSingle(),
    supabase
      .from("metas")
      .select("kcal, proteina_g, carboidrato_g, gordura_g, fibra_g, agua_ml, tmb, get, formula_tmb, ajuste_calorico_pct, avisos")
      .eq("user_id", user.id)
      .eq("vigente", true)
      .maybeSingle(),
    restricoesDoUsuario(supabase, user.id),
    supabase.from("avaliacoes").select("data").eq("user_id", user.id).order("data", { ascending: false }).limit(1).maybeSingle(),
  ]);

  // Com a cobrança ligada, só assinantes entram. Logo após o pagamento o webhook pode levar alguns segundos.
  if (PAGAMENTO_ATIVO && !ativa && retorno !== "ok") redirect("/assinar");
  // Primeiro acesso: direto para o questionário.
  if (!anamnese && !(PAGAMENTO_ATIVO && !ativa)) redirect("/app/questionario");

  const primeiroNome = perfil?.nome?.split(" ")[0];
  const rotina = (anamnese?.rotina ?? {}) as Record<string, unknown>;
  const sup = (anamnese?.suplementos ?? {}) as Record<string, unknown>;
  const conteudo = plano?.conteudo as { dias: DiaSalvo[] } | undefined;

  // Lembrete do check-in semanal: 7 dias depois do último (ou do plano, se ainda não houve nenhum).
  const desde = ultimoCheckin?.data ?? (plano ? plano.created_at.slice(0, 10) : null);
  const horaDoCheckin = !!plano && !!desde && Date.now() - Date.parse(desde) >= 7 * 86_400_000;

  const avisos = (
    <>
      {horaDoCheckin && (
        <Aviso tipo="ok">
          <strong className="font-semibold text-white">Hora do check-in semanal.</strong> Registre seu peso e suas medidas para a NutriX ajustar o plano se
          precisar.{" "}
          <Link href="/app/progresso#checkin" className="font-semibold text-nx-verde underline-offset-4 hover:underline">
            Fazer check-in
          </Link>
        </Aviso>
      )}
      {PAGAMENTO_ATIVO && !ativa && retorno === "ok" && (
        <Aviso tipo="ok">Pagamento recebido! Estamos confirmando sua assinatura. Atualize a página em alguns segundos.</Aviso>
      )}
      {questionario === "ok" && plano && (
        <Aviso tipo="ok">
          Pronto! Seu plano de 7 dias foi montado com as suas respostas. A equipe de nutricionistas revisa o plano e, se precisar de algum ajuste, você é avisado.
        </Aviso>
      )}
    </>
  );

  const secaoAssinatura = PAGAMENTO_ATIVO && (
    <div className="nx-vidro mt-5 rounded-3xl p-6">
      <h2 className="text-lg font-semibold text-white">Assinatura</h2>
      {assinatura ? (
        <p className="mt-2 text-sm text-zinc-400">
          {assinatura.cancela_no_fim ? "Cancelada. Acesso garantido até " : "Ativa. Próxima cobrança em "}
          {assinatura.periodo_fim ? dataBR(assinatura.periodo_fim) : "breve"}.
        </p>
      ) : (
        <p className="mt-2 text-sm text-zinc-400">Confirmando pagamento...</p>
      )}
      {assinatura && (
        <form action={abrirPortal} className="mt-4">
          <button className="nx-botao-vidro px-5 py-2 text-sm font-medium">
            Gerenciar assinatura (cartão, faturas, cancelar)
          </button>
        </form>
      )}
    </div>
  );

  return (
    <div className="nx-tema-verde relative min-h-screen overflow-x-clip bg-nx-tinta text-white">
      <Fundo />
      <Efeitos />
      <div className="relative z-10">
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="nx-barra mx-3 mt-3 flex h-14 items-center justify-between rounded-full px-5 sm:mx-auto sm:max-w-6xl">
          <Link href="/" aria-label="Início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-5 w-auto sm:h-6" />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            {conteudo && (
              <>
                <a href="#cardapio" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
                  Cardápio
                </a>
                <a href="#marmita" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
                  Marmita
                </a>
                <a href="#compras" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
                  Lista de compras
                </a>
              </>
            )}
            <Link href="/app/progresso" className="px-3 py-2 text-zinc-300 hover:text-white">
              Progresso
            </Link>
            <Link href="/app/questionario" className="hidden px-3 py-2 text-zinc-300 hover:text-white lg:block">
              Refazer questionário
            </Link>
            <form action="/auth/sair" method="post">
              <button className="nx-botao-vidro px-4 py-1.5">Sair</button>
            </form>
          </nav>
        </div>
      </header>

      {conteudo && meta && anamnese ? (
        <Painel
          nome={primeiroNome}
          sexo={anamnese.sexo === "feminino" ? "feminino" : "masculino"}
          semana={datasDaSemana()}
          objetivo={{ valor: anamnese.objetivo, nome: OBJETIVOS.find((o) => o.valor === anamnese.objetivo)?.nome ?? "seu objetivo" }}
          meta={{
            kcal: meta.kcal,
            proteinaG: meta.proteina_g,
            carboidratoG: meta.carboidrato_g,
            gorduraG: meta.gordura_g,
            fibraG: meta.fibra_g,
            aguaMl: meta.agua_ml,
            tmb: meta.tmb,
            get: meta.get,
            ajustePct: Number(meta.ajuste_calorico_pct ?? 0),
            formula: meta.formula_tmb,
            avisos: meta.avisos ?? [],
          }}
          dados={{
            pesoKg: Number(anamnese.peso_kg),
            alturaCm: Number(anamnese.altura_cm),
            idade: anamnese.idade,
            atividade: NIVEIS_ATIVIDADE.find((n) => n.valor === anamnese.nivel_atividade)?.nome ?? "",
            pesoDesejadoKg: rotina.peso_desejado_kg != null ? Number(rotina.peso_desejado_kg) : null,
          }}
          dias={conteudo.dias}
          hoje={diaDeHoje()}
          horarios={horariosSugeridos(rotina.acorda as string, rotina.dorme as string, conteudo.dias[0]?.refeicoes.length ?? 5)}
          permitidos={restricoes ? alimentosPermitidos(restricoes).map((i) => i.alimento.id) : []}
          suplementos={{
            wheyNoPlano: !!anamnese.whey_usa_e_gosta,
            usaWhey: !!sup.usa_whey,
            saborWhey: (sup.sabor_whey as string) || undefined,
            creatina: !!sup.usa_creatina,
            outros: (sup.outros as string) || undefined,
          }}
          aguaAtualLitros={rotina.agua_litros_dia != null ? Number(rotina.agua_litros_dia) : null}
          montadoEm={dataBR(plano!.created_at)}
          diaLivre={anamnese.refeicao_livre ? anamnese.refeicao_livre_dia : null}
          avisos={avisos}
          rodape={secaoAssinatura}
          salvarTroca={trocarAlimento}
          salvarDesfazer={desfazerTrocas}
        />
      ) : (
        <main className="relative overflow-hidden">
          <div className="nx-piso opacity-60" aria-hidden />
          <div className="relative mx-auto max-w-3xl px-5 pb-20 pt-32">
            <span className="nx-selo nx-entra">
              <span className="nx-ponto" aria-hidden /> Quase lá
            </span>
            <h1 className="mt-6 font-[family-name:var(--font-inter)] text-4xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
              <span className="nx-texto-prata">{primeiroNome ? `${primeiroNome}, falta` : "Falta"}</span>{" "}
              <span className="nx-texto-luz">só montar o seu plano.</span>
            </h1>
            <div className="mt-6 space-y-3">
              {avisos}
              {questionario === "erro" && (
                <Aviso tipo="atencao">Suas respostas foram salvas, mas não conseguimos montar o plano agora. Tente de novo no botão abaixo.</Aviso>
              )}
            </div>
            {anamnese && (
              <div className="nx-borda nx-vidro-forte mt-8 rounded-3xl p-6">
                <p className="flex items-center gap-2 text-sm text-zinc-400">
                  <ClipboardList className="h-4 w-4 text-nx-verde" aria-hidden /> Questionário respondido em {dataBR(anamnese.created_at)}
                </p>
                <form action={montarMeuPlano} className="mt-5">
                  <button className="nx-botao px-6 py-3">
                    Montar meu plano de 7 dias <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </form>
              </div>
            )}
            {secaoAssinatura}
          </div>
        </main>
      )}
      </div>
    </div>
  );
}
