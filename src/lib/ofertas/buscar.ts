import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_CHAVE_PUBLICA, SUPABASE_URL } from "@/lib/supabase/config";
import { OFERTAS_PADRAO, type Oferta } from "./padrao";

interface Linha {
  id: Oferta["id"];
  nome: string;
  preco_centavos: number;
  intervalo: Oferta["intervalo"];
  intervalo_qtd: number;
  resumo: string;
  recursos: string[];
  destaque: boolean;
  ativo: boolean;
}

/**
 * Lê os planos da tabela `ofertas`. Enquanto a tabela não existe (migração ainda não aplicada), usa os valores iniciais.
 * Qualquer outra falha é erro de verdade: melhor não abrir o pagamento do que cobrar um preço antigo.
 */
export async function buscarOfertas({ todas = false } = {}): Promise<Oferta[]> {
  const sb = createClient(SUPABASE_URL, SUPABASE_CHAVE_PUBLICA, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.from("ofertas").select("id, nome, preco_centavos, intervalo, intervalo_qtd, resumo, recursos, destaque, ativo").order("ordem");
  if (error) {
    if (error.code === "PGRST205" || error.code === "42P01") return OFERTAS_PADRAO;
    throw new Error(`Não foi possível ler os planos: ${error.message}`);
  }
  const ofertas = (data as Linha[]).map((l) => ({
    id: l.id,
    nome: l.nome,
    precoCentavos: l.preco_centavos,
    intervalo: l.intervalo,
    intervaloQtd: l.intervalo_qtd,
    resumo: l.resumo,
    recursos: l.recursos,
    destaque: l.destaque,
    ativo: l.ativo,
  }));
  return todas ? ofertas : ofertas.filter((o) => o.ativo);
}

/** Para a página de vendas: no build, uma falha do banco não pode derrubar a publicação. */
export async function ofertasDaPagina(): Promise<Oferta[]> {
  try {
    return await buscarOfertas();
  } catch (e) {
    // Fora do build, o erro sobe e o Next mantém no ar a última versão boa da página.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.error(e);
    return OFERTAS_PADRAO;
  }
}
