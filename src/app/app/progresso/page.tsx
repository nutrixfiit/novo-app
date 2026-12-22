import Link from "next/link";
import { redirect } from "next/navigation";
import "@fontsource/inter/800.css";
import Efeitos from "@/components/cinema/Efeitos";
import Fundo from "@/components/cinema/Fundo";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { OBJETIVOS } from "@/lib/questionario/esquema";
import { criarClienteServidor } from "@/lib/supabase/server";
import { apagarFoto, salvarCheckin } from "./actions";
import Progresso, { type Ajuste, type Registro } from "./Progresso";

export const metadata = { title: "Meu progresso | NutriX" };

const dataSP = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

export default async function PaginaProgresso() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?depois=/app/progresso");

  const [{ data: ativa }, { data: perfil }, { data: anamnese }, { data: meta }, { data: avs }, { data: adapt }] = await Promise.all([
    supabase.rpc("assinatura_ativa"),
    supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
    supabase
      .from("anamneses")
      .select("created_at, sexo, peso_kg, medidas, objetivo, rotina")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("metas").select("kcal").eq("user_id", user.id).eq("vigente", true).maybeSingle(),
    supabase.from("avaliacoes").select("id, data, peso_kg, medidas, adesao, fotos, plano_ajustado").eq("user_id", user.id).order("data"),
    supabase.from("adaptacoes").select("created_at, acao, decisao").eq("user_id", user.id).in("acao", ["reduzir", "aumentar"]).order("created_at", { ascending: false }).limit(10),
  ]);
  if (PAGAMENTO_ATIVO && !ativa) redirect("/assinar");
  if (!anamnese) redirect("/app/questionario");

  // Fotos privadas: links temporários (1 hora), só do próprio usuário.
  const caminhos = (avs ?? []).flatMap((a) => (a.fotos ?? []) as string[]);
  const links = new Map<string, string>();
  if (caminhos.length) {
    const { data } = await supabase.storage.from("progresso").createSignedUrls(caminhos, 3600);
    for (const l of data ?? []) if (l.path && l.signedUrl) links.set(l.path, l.signedUrl);
  }

  const registros: Registro[] = (avs ?? []).map((a) => ({
    id: a.id,
    data: a.data,
    pesoKg: a.peso_kg != null ? Number(a.peso_kg) : null,
    medidas: (a.medidas ?? {}) as Record<string, number>,
    adesao: a.adesao != null ? Number(a.adesao) : null,
    fotos: ((a.fotos ?? []) as string[]).map((c) => ({ caminho: c, url: links.get(c) ?? null })),
    planoAjustado: !!a.plano_ajustado,
  }));

  const ajustes: Ajuste[] = (adapt ?? []).map((a) => {
    const d = (a.decisao ?? {}) as { novaKcal?: number; kcalAntes?: number; justificativa?: string };
    return { data: dataSP(a.created_at), acao: a.acao, kcalAntes: d.kcalAntes ?? null, kcalDepois: d.novaKcal ?? null };
  });

  const rotina = (anamnese.rotina ?? {}) as Record<string, unknown>;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-nx-tinta text-white">
      <Fundo />
      <Efeitos />
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="nx-barra mx-3 mt-3 flex h-14 items-center justify-between rounded-full px-5 sm:mx-auto sm:max-w-6xl">
          <Link href="/app" aria-label="Voltar para o meu plano">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-5 w-auto sm:h-6" />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <a href="#checkin" className="hidden px-3 py-2 text-zinc-300 hover:text-white sm:block">
              Check-in
            </a>
            <a href="#evolucao" className="hidden px-3 py-2 text-zinc-300 hover:text-white sm:block">
              Evolução
            </a>
            <a href="#compartilhar" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
              Compartilhar
            </a>
            <a href="#fotos" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
              Fotos
            </a>
            <Link href="/app" className="nx-botao-vidro px-4 py-1.5">
              Meu plano
            </Link>
          </nav>
        </div>
      </header>
      <div className="relative z-10">
        <Progresso
          userId={user.id}
          nome={perfil?.nome?.split(" ")[0]}
          objetivo={OBJETIVOS.find((o) => o.valor === anamnese.objetivo)?.nome ?? "seu objetivo"}
          atleta={anamnese.sexo === "masculino" ? "m" : "f"}
          inicio={{ data: dataSP(anamnese.created_at), pesoKg: Number(anamnese.peso_kg), medidas: (anamnese.medidas ?? {}) as Record<string, number> }}
          pesoDesejadoKg={rotina.peso_desejado_kg != null ? Number(rotina.peso_desejado_kg) : null}
          kcalAtual={meta?.kcal ?? null}
          registros={registros}
          ajustes={ajustes}
          hoje={new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" })}
          salvar={salvarCheckin}
          apagarFoto={apagarFoto}
        />
      </div>
    </div>
  );
}
