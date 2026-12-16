import Efeitos from "@/components/cinema/Efeitos";
import Fundo from "@/components/cinema/Fundo";
import Palavras from "@/components/cinema/Palavras";
import Formulario from "./Formulario";

export default function CascaQuestionario({ nome }: { nome: string }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-nx-tinta text-white">
      <Fundo />
      <Efeitos />
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="nx-barra mx-3 mt-3 flex h-14 items-center justify-between rounded-full px-5 sm:mx-auto sm:max-w-5xl">
          <a href="/app" aria-label="Voltar para a sua área">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-5 w-auto sm:h-6" />
          </a>
          <a href="/app" className="nx-botao-vidro px-4 py-1.5 text-sm">
            Sair
          </a>
        </div>
      </header>
      <main className="relative z-10 px-5 pb-16 pt-28 sm:pt-36">
        <div className="mx-auto mb-10 max-w-2xl">
          <span className="nx-selo nx-entra">
            <span className="nx-ponto" aria-hidden /> Questionário inicial
          </span>
          <h1 className="mt-6 font-[family-name:var(--font-inter)] text-4xl font-bold leading-[1.05] tracking-[-0.035em] sm:text-5xl" style={{ perspective: "800px" }}>
            <Palavras className="nx-texto-prata" texto="Vamos montar" />
            <Palavras className="nx-texto-luz" texto="seu plano." inicio={2} />
          </h1>
          <p className="nx-entra mt-4 text-zinc-400" style={{ "--atraso": "400ms" } as React.CSSProperties}>
            Leva uns 5 minutos. Com essas respostas a NutriX calcula suas metas, monta seu cardápio de 7 dias na hora, e a equipe de nutricionistas
            revisa o seu plano.
          </p>
        </div>
        <Formulario nomeInicial={nome} />
      </main>
    </div>
  );
}
