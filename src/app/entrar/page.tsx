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
    <div className="flex min-h-screen items-center justify-center bg-emerald-50 px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Nutri<span className="text-emerald-600">X</span>
        </Link>
        <h1 className="mt-6 text-2xl font-bold">{modo === "entrar" ? "Entrar na sua conta" : "Criar sua conta"}</h1>

        <form onSubmit={enviar} className="mt-6 space-y-4">
          {modo === "cadastrar" && (
            <label className="block">
              <span className="text-sm font-medium">Nome</span>
              <input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-emerald-600"
                autoComplete="name"
              />
            </label>
          )}
          <label className="block">
            <span className="text-sm font-medium">E-mail</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-emerald-600"
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Senha</span>
            <input
              required
              type="password"
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-emerald-600"
              autoComplete={modo === "entrar" ? "current-password" : "new-password"}
            />
          </label>

          {modo === "cadastrar" && (
            <label className="flex items-start gap-3 text-sm text-zinc-600">
              <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} className="mt-1" />
              <span>
                Autorizo a NutriX a usar meus dados pessoais e de saúde (peso, medidas, restrições) para montar e ajustar
                meu plano alimentar, conforme a LGPD.
              </span>
            </label>
          )}

          {erro && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erro}</p>}
          {aviso && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{aviso}</p>}

          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-full bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          {modo === "entrar" ? "Ainda não tem conta?" : "Já tem conta?"}{" "}
          <button
            type="button"
            onClick={() => setModo(modo === "entrar" ? "cadastrar" : "entrar")}
            className="font-semibold text-emerald-700 hover:underline"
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
