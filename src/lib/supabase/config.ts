// Endereço e chave PÚBLICA (publishable) do Supabase da NutriX.
// A chave publishable é feita para ir ao navegador: ela só acessa o que as regras de RLS permitem.
// As variáveis de ambiente, se existirem, têm prioridade. A chave secreta (service role) NUNCA entra aqui.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ojesgcolwdfbtebpzaqh.supabase.co";
export const SUPABASE_CHAVE_PUBLICA =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_Z8npFWTObux_pa-1qHSjCA_8v2-ntZN";
