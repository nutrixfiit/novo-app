"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Esfera from "./Esfera";

/** Esfera flutuante que leva para a conversa com a Luna. Aparece no painel e no progresso. */
export default function BotaoLuna() {
  const rota = usePathname();
  if (rota !== "/app" && rota !== "/app/progresso") return null;
  return (
    <Link href="/app/luna" aria-label="Falar com a Luna" className="luna-flutuante group">
      <span className="luna-etiqueta">Fale com a Luna</span>
      <Esfera resolucao={176} className="h-[4.25rem] w-[4.25rem]" />
    </Link>
  );
}
