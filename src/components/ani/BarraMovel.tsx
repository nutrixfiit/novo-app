"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Movel } from "./Movel";

/** No celular, o botão de assinar fica sempre à mão, menos onde já existe outro na tela. */
export default function BarraMovel({ cta, aPartirDe }: { cta: string; aPartirDe: { valor: string; plano: string } | null }) {
  const [mostrar, setMostrar] = useState(false);
  useEffect(() => {
    const visiveis = new Set<Element>();
    const obs = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting) visiveis.add(e.target);
        else visiveis.delete(e.target);
      }
      setMostrar(visiveis.size === 0);
    });
    document.querySelectorAll(".ani-abertura, .ani-planos, .ani-final, .ani-rodape").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return (
    <Movel>
      <AnimatePresence>
        {mostrar && (
          <m.div className="ani-barra" initial={{ y: "120%" }} animate={{ y: 0 }} exit={{ y: "120%" }}>
            {aPartirDe && <p><strong>{aPartirDe.valor}</strong> por mês<br />no plano {aPartirDe.plano}</p>}
            <Link href={cta} className="ani-botao pequeno">Quero começar</Link>
          </m.div>
        )}
      </AnimatePresence>
    </Movel>
  );
}
