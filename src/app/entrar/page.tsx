"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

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

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-5 py-12 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-lime-300/10 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      </div>
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/70 p-8 shadow-2xl backdrop-blur">
        <Link href="/" aria-label="Voltar para o início" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-7 w-auto" />
        </Link>
        <h1 className="mt-8 text-2xl font-bold tracking-tight">{modo === "entrar" ? "Entrar na sua conta" : "Criar sua conta"}</h1>

        <form onSubmit={enviar} className="mt-6 space-y-4">
          {modo === "cadastrar" && (
            <label className="block">
              <span className="text-sm font-medium text-zinc-300">Nome</span>
              <input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
                autoComplete="name"
              />
            </label>
          )}
          <label className="block">
            <span className="text-sm font-medium text-zinc-300">E-mail</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-zinc-300">Senha</span>
            <input
              required
              type="password"
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 outline-none focus:border-emerald-400"
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
            />
          </label>

          {modo === "cadastrar" && (
            <label className="flex items-start gap-3 text-sm text-zinc-400">
              <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="mt-1 accent-emerald-400" />
              <span>
                Autorizo a NutriX a usar meus dados pessoais e de saúde (peso, medidas, restrições) para montar e ajustar
                meu plano alimentar, conforme a LGPD.
              </span>
            </label>
          )}

          {erro && <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{erro}</p>}
          {aviso && <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">{aviso}</p>}

          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-full bg-emerald-400 py-3.5 font-semibold text-zinc-950 shadow-[0_0_40px_-8px] shadow-emerald-400/60 transition hover:bg-emerald-300 disabled:opacity-60"
          >
            {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          {modo === "entrar" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
          <button
            type="button"
            onClick={() => setModo(modo === "entrar" ? "cadastrar" : "entrar")}
            className="font-semibold text-emerald-400 hover:underline"
          >
            {modo === "entrar" ? "Criar conta" : "Entrar"}
          </button>
        </p>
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
