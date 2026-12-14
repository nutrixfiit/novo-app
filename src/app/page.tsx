import Link from "next/link";
import {
  Apple,
  Calculator,
  CheckCircle2,
  ChefHat,
  LineChart,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const PRECO = "19,90";

const passos = [
  {
    titulo: "Conte sobre você",
    texto: "Objetivo, rotina, horários, alimentos que ama e os que não come de jeito nenhum.",
  },
  {
    titulo: "A NutriX calcula",
    texto: "Calorias, proteínas, carboidratos, gorduras, fibras e água a partir dos seus dados.",
  },
  {
    titulo: "Receba seu cardápio",
    texto: "6 dias de refeições com 2 opções cada, quantidades em gramas e medidas caseiras.",
  },
  {
    titulo: "Evolua com ajustes",
    texto: "Registre peso e medidas; o plano é ajustado aos poucos, sem mudanças bruscas.",
  },
];

const recursos = [
  {
    icone: Calculator,
    titulo: "Contas conferidas",
    texto:
      "Cada valor vem da Tabela Brasileira de Composição de Alimentos (TACO) e é somado e conferido antes de chegar até você.",
  },
  {
    icone: Apple,
    titulo: "Respeita o que você não come",
    texto: "Alimento que você rejeita ou tem alergia não aparece em nenhuma refeição nem substituição.",
  },
  {
    icone: ChefHat,
    titulo: "Modo de preparo simples",
    texto: "Receitas práticas, com ingredientes fáceis de achar e foto de cada prato.",
  },
  {
    icone: RefreshCw,
    titulo: "Trocas inteligentes",
    texto: "Não tem frango hoje? Troque por algo equivalente sem bagunçar suas metas do dia.",
  },
  {
    icone: MessageCircle,
    titulo: "Luna, sua assistente 24h",
    texto: "Tire dúvidas sobre refeições, quantidades e substituições a qualquer hora.",
  },
  {
    icone: LineChart,
    titulo: "Acompanhamento semanal",
    texto: "Histórico de peso, medidas e dietas anteriores para o plano evoluir com você.",
  },
];

const incluso = [
  "Plano alimentar personalizado de 6 dias",
  "2 opções equivalentes por refeição",
  "Gramas, medidas caseiras e macros de cada refeição",
  "Substituições ilimitadas",
  "Luna disponível 24 horas",
  "Ajustes conforme sua evolução",
];

const perguntas = [
  {
    p: "A NutriX substitui o nutricionista?",
    r: "Não. A NutriX é uma ferramenta de apoio para uma alimentação mais organizada. Em caso de doenças, sintomas ou necessidades clínicas, procure um nutricionista ou médico.",
  },
  {
    p: "Posso cancelar quando quiser?",
    r: "Sim. A assinatura é mensal, sem fidelidade. Você cancela pela própria área do assinante e mantém o acesso até o fim do período pago.",
  },
  {
    p: "A NutriX monta treinos?",
    r: "Não. A NutriX cuida só da sua alimentação.",
  },
  {
    p: "Meus dados ficam seguros?",
    r: "Sim. Seus dados de saúde ficam em servidores no Brasil, só você tem acesso a eles e tratamos tudo conforme a LGPD.",
  },
];

export default function Inicio() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="sticky top-0 z-20 border-b border-zinc-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Nutri<span className="text-emerald-600">X</span>
          </Link>
          <nav className="flex items-center gap-2 text-sm">
            <a href="#como-funciona" className="hidden px-3 py-2 text-zinc-600 hover:text-zinc-900 sm:block">
              Como funciona
            </a>
            <a href="#preco" className="hidden px-3 py-2 text-zinc-600 hover:text-zinc-900 sm:block">
              Preço
            </a>
            <Link href="/entrar" className="px-3 py-2 font-medium text-zinc-700 hover:text-zinc-900">
              Entrar
            </Link>
            <Link
              href="/assinar"
              className="rounded-full bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
            >
              Assinar
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-gradient-to-b from-emerald-50 to-white">
          <div className="mx-auto max-w-6xl px-5 py-20 text-center sm:py-28">
            <p className="mx-auto mb-5 inline-block rounded-full bg-emerald-100 px-4 py-1 text-sm font-medium text-emerald-800">
              Nutrição personalizada com inteligência
            </p>
            <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Uma dieta feita para a sua rotina, com as contas certas.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-600">
              A NutriX monta seu cardápio de 6 dias com base no seu corpo, objetivo, horários e gosto. Tudo em gramas,
              com medidas caseiras, modo de preparo e a Luna para tirar dúvidas.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/assinar"
                className="w-full rounded-full bg-emerald-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 sm:w-auto"
              >
                Começar por R$ {PRECO}/mês
              </Link>
              <a href="#como-funciona" className="px-6 py-4 font-medium text-zinc-700 hover:text-zinc-900">
                Ver como funciona
              </a>
            </div>
            <p className="mt-4 text-sm text-zinc-500">Cancele quando quiser. Sem fidelidade.</p>
          </div>
        </section>

        <section id="como-funciona" className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-center text-3xl font-bold sm:text-4xl">Como funciona</h2>
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {passos.map((passo, i) => (
              <li key={passo.titulo} className="rounded-2xl border border-zinc-100 p-6 shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{passo.titulo}</h3>
                <p className="mt-2 text-zinc-600">{passo.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-zinc-50">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="text-center text-3xl font-bold sm:text-4xl">Simples por fora, criteriosa por dentro</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recursos.map(({ icone: Icone, titulo, texto }) => (
                <div key={titulo} className="rounded-2xl bg-white p-6 shadow-sm">
                  <Icone className="h-8 w-8 text-emerald-600" aria-hidden />
                  <h3 className="mt-4 text-lg font-semibold">{titulo}</h3>
                  <p className="mt-2 text-zinc-600">{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="preco" className="mx-auto max-w-6xl px-5 py-20">
          <div className="mx-auto max-w-md rounded-3xl border-2 border-emerald-600 p-8 text-center shadow-xl">
            <h2 className="text-2xl font-bold">NutriX mensal</h2>
            <p className="mt-6">
              <span className="text-5xl font-bold">R$ {PRECO}</span>
              <span className="text-zinc-500">/mês</span>
            </p>
            <p className="mt-2 text-sm text-zinc-500">Cobrança automática todo mês no cartão. Cancele quando quiser.</p>
            <ul className="mt-8 space-y-3 text-left">
              {incluso.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-600" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/assinar"
              className="mt-8 block rounded-full bg-emerald-600 px-8 py-4 text-lg font-semibold text-white hover:bg-emerald-700"
            >
              Assinar agora
            </Link>
          </div>
        </section>

        <section className="bg-zinc-50">
          <div className="mx-auto max-w-3xl px-5 py-20">
            <h2 className="text-center text-3xl font-bold sm:text-4xl">Perguntas frequentes</h2>
            <div className="mt-10 space-y-4">
              {perguntas.map(({ p, r }) => (
                <details key={p} className="group rounded-2xl bg-white p-5 shadow-sm">
                  <summary className="cursor-pointer list-none font-semibold">{p}</summary>
                  <p className="mt-3 text-zinc-600">{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-100">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" aria-hidden /> Dados protegidos conforme a LGPD.
          </p>
          <p>A NutriX não substitui o acompanhamento de um nutricionista.</p>
        </div>
      </footer>
    </div>
  );
}
