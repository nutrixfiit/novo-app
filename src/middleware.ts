import { createServerClient } from "@supabase/ssr";
import { SUPABASE_CHAVE_PUBLICA, SUPABASE_URL } from "@/lib/supabase/config";
import { NextResponse, type NextRequest } from "next/server";

// Renova a sessão do Supabase e protege a área do assinante.
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_CHAVE_PUBLICA,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista) => {
          lista.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          lista.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const protegida = ["/app", "/assinar", "/admin/planos"].some((p) => request.nextUrl.pathname.startsWith(p));
  if (protegida && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = "";
    url.searchParams.set("depois", request.nextUrl.pathname + request.nextUrl.search);
    // Quem chega para assinar normalmente ainda não tem conta.
    if (request.nextUrl.pathname.startsWith("/assinar")) url.searchParams.set("modo", "cadastrar");
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/app/:path*", "/assinar/:path*", "/entrar", "/auth/:path*", "/admin/planos"],
};
