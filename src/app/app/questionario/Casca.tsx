import Formulario from "./Formulario";

export default function CascaQuestionario({ nome }: { nome: string }) {
  return (
    <div className="min-h-screen bg-[#f7f6f2]">
      <header className="bg-zinc-950">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <a href="/app" aria-label="Voltar para a sua área">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-6 w-auto" />
          </a>
          <a href="/app" className="text-sm text-zinc-300 hover:text-white">
            Sair
          </a>
        </div>
      </header>
      <main className="px-5 py-10 sm:py-14">
        <div className="mx-auto mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Questionário inicial</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Vamos montar seu plano.</h1>
          <p className="mt-3 text-zinc-600">
            Leva uns 5 minutos. Com essas respostas a NutriX calcula suas metas, monta seu cardápio de 7 dias na hora, e a
            equipe de nutricionistas revisa o seu plano.
          </p>
        </div>
        <Formulario nomeInicial={nome} />
      </main>
    </div>
  );
}
