import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Marca from "../Marca";

export default function Final({ cta }: { cta: string }) {
  return (
    <>
      <section className="ani-final" data-cena="final">
        <div className="texto">
          <h2 data-titulo>Chega de dietas genéricas.<br />Comece uma jornada personalizada.</h2>
          <p className="ani-lead" data-sobe>Sua alimentação pode acompanhar seus objetivos, sua rotina e suas necessidades.</p>
          <div data-sobe><Link href={cta} className="ani-botao grande">Quero começar agora <ArrowRight aria-hidden /></Link></div>
          <p className="trio" data-sobe>Nutrição personalizada. Inteligência artificial. Acompanhamento profissional.</p>
        </div>
      </section>
      <footer className="ani-rodape">
        <div>
          <Marca />
          <p>Adaptive Nutrition Intelligence</p>
        </div>
        <nav aria-label="Rodapé">
          <a href="#como-funciona">Como funciona</a>
          <a href="#planos">Planos</a>
          <a href="#perguntas">Perguntas</a>
          <Link href="/entrar">Entrar</Link>
          <Link href="/app">Área do assinante</Link>
        </nav>
        <p className="aviso">A NutriX não faz diagnóstico nem promete resultados. As informações do site não substituem a avaliação de um profissional de saúde.</p>
      </footer>
    </>
  );
}
