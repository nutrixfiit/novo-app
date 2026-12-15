import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { criarClienteServidor } from "@/lib/supabase/server";
import { iniciarAssinatura } from "./actions";

export const metadata = { title: "Assinar | NutriX" };

export default async function Assinar({ searchParams }: { searchParams: Promise<{ cancelado?: string }> }) {
  const { cancelado } = await searchParams;
  // Fase de testes: sem cobrança, segue direto para a área do usuário.
  if (!PAGAMENTO_ATIVO) redirect("/app");
  const supabase = await criarClienteServidor();
  const { data: ativa } = await supabase.rpc("assinatura_ativa");
  if (ativa) redirect("/app");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-5 py-12 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-lime-300/10 blur-[100px]" />
      </div>
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/70 p-8 text-center shadow-2xl backdrop-blur">
        <Link href="/" aria-label="Voltar para o início" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="mx-auto h-7 w-auto" />
        </Link>
        <h1 className="mt-8 text-2xl font-bold tracking-tight">Plano mensal</h1>
        <p className="mt-4">
          <span className="text-5xl font-bold">R$ 19,90</span>
          <span className="text-zinc-400">/mês</span>
        </p>
        {cancelado && (
          <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            O pagamento não foi concluído. Você pode tentar de novo quando quiser.
          </p>
        )}
        <ul className="mt-8 space-y-3 text-left text-zinc-300">
          {[
            "Plano alimentar personalizado de 7 dias, de segunda a domingo",
            "Substituições ilimitadas e Luna 24h",
            "Ajustes conforme sua evolução",
            "Cancele quando quiser, sem fidelidade",
          ].map((item) => (
            <li key={item} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-400" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <form action={iniciarAssinatura} className="mt-8">
          <button className="w-full rounded-full bg-emerald-400 py-4 text-lg font-semibold text-zinc-950 shadow-[0_0_40px_-8px] shadow-emerald-400/60 transition hover:bg-emerald-300">
            Ir para o pagamento
          </button>
        </form>
        <p className="mt-4 text-xs text-zinc-400">
          Pagamento seguro processado pelo Stripe. A cobrança se repete todo mês até você cancelar.
        </p>
      </div>
    </div>
  );
}
