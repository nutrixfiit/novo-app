import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { criarClienteServidor } from "@/lib/supabase/server";
import { iniciarAssinatura } from "./actions";
import Fundo from "@/components/cinema/Fundo";

export const metadata = { title: "Assinar | NutriX" };

export default async function Assinar({ searchParams }: { searchParams: Promise<{ cancelado?: string }> }) {
  const { cancelado } = await searchParams;
  // Fase de testes: sem cobrança, segue direto para a área do usuário.
  if (!PAGAMENTO_ATIVO) redirect("/app");
  const supabase = await criarClienteServidor();
  const { data: ativa } = await supabase.rpc("assinatura_ativa");
  if (ativa) redirect("/app");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-nx-tinta px-5 py-12 text-white">
      <Fundo />
      <div className="nx-entra nx-borda nx-vidro-forte relative z-10 w-full max-w-md rounded-[2rem] p-8 text-center sm:p-10">
        <Link href="/" aria-label="Voltar para o início" className="inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="mx-auto h-7 w-auto" />
        </Link>
        <h1 className="mt-8 text-2xl font-bold tracking-tight nx-texto-prata">Plano mensal</h1>
        <p className="mt-4">
          <span className="nx-texto-luz font-[family-name:var(--font-inter)] text-6xl font-bold tracking-[-0.03em]">R$ 19,90</span>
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
              <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-nx-verde" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <form action={iniciarAssinatura} className="mt-8">
          <button className="nx-botao w-full py-4 text-lg">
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
