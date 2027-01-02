"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, m, useScroll, useTransform } from "framer-motion";
import { Menu, X } from "lucide-react";
import Marca from "../Marca";
import { Movel } from "../Movel";

const LINKS = [
  ["#como-funciona", "Como funciona"],
  ["#experiencia", "Experiência"],
  ["#acompanhamento", "Acompanhamento"],
  ["#planos", "Planos"],
  ["#perguntas", "Perguntas"],
] as const;

export default function Topo({ cta }: { cta: string }) {
  const [aberto, setAberto] = useState(false);
  const { scrollY } = useScroll();
  const fundo = useTransform(scrollY, [0, 240], [0, 1]);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  return (
    <Movel>
      <header className="ani-topo">
        <m.div className="fundo" style={{ opacity: fundo }} aria-hidden />
        <Link href="/" aria-label="NutriX, página inicial"><Marca /></Link>
        <nav aria-label="Seções">
          {LINKS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        </nav>
        <div className="acoes">
          <Link href="/entrar" className="entrar">Entrar</Link>
          <a href="#planos" className="ani-botao pequeno">Assinar</a>
          <button type="button" className="menu" aria-expanded={aberto} aria-controls="menu-movel" aria-label={aberto ? "Fechar menu" : "Abrir menu"} onClick={() => setAberto((v) => !v)}>
            {aberto ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </header>
      <AnimatePresence>
        {aberto && (
          <m.nav id="menu-movel" className="ani-menu" aria-label="Menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            {LINKS.map(([h, t]) => <a key={h} href={h} onClick={() => setAberto(false)}>{t}</a>)}
            <Link href="/entrar">Entrar</Link>
            <Link href={cta} className="ani-botao">Quero minha dieta personalizada</Link>
          </m.nav>
        )}
      </AnimatePresence>
    </Movel>
  );
}
