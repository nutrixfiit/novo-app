"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";
import Efeitos from "@/components/cinema/Efeitos";
import Fundo from "@/components/cinema/Fundo";
import Palavras from "@/components/cinema/Palavras";

function destinoSeguro(valor: string | null) {
  // Só aceita caminhos internos, para não virar redirecionamento aberto.
  return valor && valor.startsWith("/") && !valor.startsWith("//") ? valor : "/app";
}

function Formulario() {
  const router = useRouter();
  const params = useSearchParams();
  const depois = destinoSeguro(params.get("depois"));
  const [modo, setModo] = useState<"entrar" | "cadastrar">(params.get("modo") === "cadastrar" ? "cadastrar" : "entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [aceite, setAceite] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setAviso(null);
    setCarregando(true);
    const supabase = criarClienteNavegador();
    try {
      if (modo === "cadastrar") {
        if (!aceite) throw new Error("Para continuar, aceite o uso dos seus dados de saúde.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            data: { nome, consentimento_lgpd_em: new Date().toISOString() },
            emailRedirectTo: `${window.location.origin}/auth/callback?depois=${encodeURIComponent(depois)}`,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setAviso("Enviamos um link de confirmação para o seu e-mail. Abra o link para continuar.");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw new Error("E-mail ou senha incorretos.");
      }
      router.replace(depois);
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível continuar. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  const cadastro = modo === "cadastrar";

  return (
    <div className="relative min-h-screen overflow-hidden bg-nx-tinta text-white">
      <Fundo />
      <Efeitos />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        {/* Lado cinematográfico (computador) */}
        <div className="relative hidden lg:block">
          <div className="nx-entra">
            <Link href="/" aria-label="Voltar para o início" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-7 w-auto" />
            </Link>
          </div>
          <h2 className="mt-14 font-[family-name:var(--font-inter)] text-6xl font-bold leading-[1.02] tracking-[-0.035em]" style={{ perspective: "800px" }}>
            <Palavras className="nx-texto-prata" texto="Seu plano começa" />
            <Palavras className="nx-texto-luz" texto="em poucos minutos." inicio={3} />
          </h2>
          <p className="nx-entra mt-6 max-w-md text-lg leading-relaxed text-zinc-400" style={{ "--atraso": "500ms" } as React.CSSProperties}>
            Responda o questionário e receba na hora um cardápio de 7 dias, com as contas conferidas na tabela TACO.
          </p>
          <div className="relative mt-14 h-56">
            <div className="nx-orbita gira pointer-events-none absolute -left-10 top-1/2 h-80 w-80 -translate-y-1/2" aria-hidden />
            <div className="nx-flutua nx-vidro-forte nx-entra absolute left-0 top-0 w-64 rounded-2xl p-4" style={{ "--atraso": "700ms" } as React.CSSProperties}>
              <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Meta do dia</p>
              <p className="mt-1 text-2xl font-semibold text-white">1.850 kcal</p>
              <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-white/5">
                <span className="w-[30%] bg-nx-verde" />
                <span className="w-[45%] bg-nx-ciano" />
                <span className="w-[25%] bg-nx-violeta" />
              </div>
            </div>
            <div className="nx-flutua atraso nx-vidro-forte nx-entra absolute left-52 top-28 flex items-center gap-3 rounded-2xl px-4 py-3" style={{ "--atraso": "900ms" } as React.CSSProperties}>
              <span className="nx-ponto" />
              <p className="text-sm text-zinc-200">2 opções equivalentes por refeição</p>
            </div>
          </div>
        </div>

        {/* Formulário */}
        <div className="nx-entra relative mx-auto w-full max-w-md" style={{ "--atraso": "200ms" } as React.CSSProperties}>
          <div className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.18),rgba(43,214,123,0.08),transparent)] blur-2xl" aria-hidden />
          <div className="nx-borda nx-vidro-forte relative rounded-[2rem] p-8 sm:p-10">
            <Link href="/" aria-label="Voltar para o início" className="inline-block lg:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-6 w-auto" />
            </Link>

            {/* Alternador entrar / criar conta */}
            <div className="relative mt-8 grid grid-cols-2 rounded-full border border-white/10 bg-black/40 p-1 text-sm lg:mt-0">
              <span
                className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                style={{ transform: cadastro ? "translateX(100%)" : "none" }}
                aria-hidden
              />
              {(["entrar", "cadastrar"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModo(m)}
                  aria-pressed={modo === m}
                  className={`relative rounded-full py-2.5 font-medium transition ${modo === m ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
                >
                  {m === "entrar" ? "Entrar" : "Criar conta"}
                </button>
              ))}
            </div>

            <h1 className="mt-8 font-[family-name:var(--font-inter)] text-3xl font-bold tracking-[-0.03em]">
              <span className="nx-texto-prata">{cadastro ? "Criar sua conta" : "Bem-vindo de volta"}</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-500">{cadastro ? "Leva menos de um minuto." : "Entre para ver o seu plano."}</p>

            <form onSubmit={enviar} className="mt-7 space-y-4">
              {cadastro && (
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">Nome</span>
                  <input required value={nome} onChange={(e) => setNome(e.target.value)} className="nx-campo mt-2" autoComplete="name" placeholder="Como podemos te chamar?" />
                </label>
              )}
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">E-mail</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="nx-campo mt-2"
                  autoComplete="email"
                  placeholder="voce@email.com"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">Senha</span>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="nx-campo mt-2"
                  autoComplete={modo === "entrar" ? "current-password" : "new-password"}
                  placeholder="Mínimo de 8 caracteres"
                />
              </label>

              {cadastro && (
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-sm text-zinc-400">
                  <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="mt-1 h-4 w-4 flex-none accent-[#2bd67b]" />
                  <span>
                    Autorizo a NutriX a usar meus dados pessoais e de saúde (peso, medidas, restrições) para montar e ajustar meu plano alimentar,
                    conforme a LGPD.
                  </span>
                </label>
              )}

              {erro && <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{erro}</p>}
              {aviso && <p className="rounded-xl border border-nx-verde/30 bg-nx-verde/10 px-4 py-3 text-sm text-zinc-100">{aviso}</p>}

              <button type="submit" disabled={carregando} className="nx-botao mt-2 w-full py-3.5">
                {carregando ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-900/30 border-t-zinc-900" aria-hidden /> Aguarde...
                  </>
                ) : modo === "entrar" ? (
                  "Entrar"
                ) : (
                  "Criar conta"
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-500">
              {modo === "entrar" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
              <button type="button" onClick={() => setModo(modo === "entrar" ? "cadastrar" : "entrar")} className="font-semibold text-white underline-offset-4 hover:underline">
                {modo === "entrar" ? "Criar conta" : "Entrar"}
              </button>
            </p>
          </div>
          <p className="relative mt-6 flex items-center justify-center gap-2 text-xs text-zinc-600">
            <span className="h-1 w-1 rounded-full bg-nx-verde" /> Dados no Brasil, protegidos conforme a LGPD
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Entrar() {
  return (
    <Suspense>
      <Formulario />
    </Suspense>
  );
}
