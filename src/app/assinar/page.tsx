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
    <div className="flex min-h-screen items-center justify-center bg-emerald-50 px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Nutri<span className="text-emerald-600">X</span>
        </Link>
        <h1 className="mt-6 text-2xl font-bold">NutriX mensal</h1>
        <p className="mt-4">
          <span className="text-5xl font-bold">R$ 19,90</span>
          <span className="text-zinc-500">/mês</span>
        </p>
        {cancelado && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            O pagamento não foi concluído. Você pode tentar de novo quando quiser.
          </p>
        )}
        <ul className="mt-8 space-y-3 text-left">
          {[
            "Plano alimentar personalizado de 7 dias, de segunda a domingo",
            "Substituições ilimitadas e Luna 24h",
            "Ajustes conforme sua evolução",
            "Cancele quando quiser, sem fidelidade",
          ].map((item) => (
            <li key={item} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-600" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <form action={iniciarAssinatura} className="mt-8">
          <button className="w-full rounded-full bg-emerald-600 py-4 text-lg font-semibold text-white hover:bg-emerald-700">
            Ir para o pagamento
          </button>
        </form>
        <p className="mt-4 text-xs text-zinc-500">
          Pagamento seguro processado pelo Stripe. A cobrança se repete todo mês até você cancelar.
        </p>
      </div>
    </div>
  );
}
