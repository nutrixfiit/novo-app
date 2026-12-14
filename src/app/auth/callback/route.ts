import { NextResponse, type NextRequest } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";

// Recebe o link de confirmação de e-mail do Supabase e cria a sessão.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const depois = searchParams.get("depois");
  const destino = depois && depois.startsWith("/") && !depois.startsWith("//") ? depois : "/app";
  if (code) {
    const supabase = await criarClienteServidor();
    await supabase.auth.exchangeCodeForSession(code);
  }
  return NextResponse.redirect(`${origin}${destino}`);
}
