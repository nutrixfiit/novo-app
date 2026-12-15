import Link from "next/link";
import "@fontsource/inter/800.css";
import {
  Activity,
  BadgeCheck,
  Stethoscope,
  ArrowRight,
  Ban,
  Calculator,
  Check,
  ChefHat,
  Clock,
  Database,
  Droplets,
  Flame,
  HeartPulse,
  Leaf,
  LineChart,
  Lock,
  MessageCircle,
  Minus,
  RefreshCw,
  Scale,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Target,
  Utensils,
  Wheat,
  X,
} from "lucide-react";
import { PAGAMENTO_ATIVO } from "@/lib/config";

// Com a cobrança desligada (fase de testes), os botões levam direto ao cadastro.
const LINK_CTA = PAGAMENTO_ATIVO ? "/assinar" : "/entrar?modo=cadastrar";


const PRECO = "19,90";
const PRECO_DIA = "0,67";

/* ------------------------------------------------------------------ */
/* Conteúdo                                                            */
/* ------------------------------------------------------------------ */

const numeros = [
  { valor: "7", rotulo: "dias de cardápio, de segunda a domingo" },
  { valor: "2", rotulo: "opções equivalentes por refeição" },
  { valor: "500+", rotulo: "alimentos da tabela brasileira TACO" },
  { valor: "24h", rotulo: "de suporte com a Luna" },
];

const passos = [
  {
    icone: Target,
    titulo: "Você conta sua história",
    texto:
      "Um questionário completo: objetivo, peso, altura, rotina, horários, nível de atividade, preferências, alergias, intolerâncias e os alimentos que você não come de jeito nenhum.",
  },
  {
    icone: Calculator,
    titulo: "A NutriX faz as contas",
    texto:
      "Calculamos seu gasto energético, a meta de calorias para o seu objetivo e a distribuição de proteínas, carboidratos, gorduras, fibras e água. Nada de porcentagem fixa igual para todo mundo.",
  },
  {
    icone: Utensils,
    titulo: "Você recebe o cardápio",
    texto:
      "7 dias de refeições, de segunda a domingo, revisadas por nutricionista, cada uma com 2 opções equivalentes, quantidades em gramas e em medidas caseiras, modo de preparo e foto do prato.",
  },
  {
    icone: LineChart,
    titulo: "O plano evolui com você",
    texto:
      "Registre peso, medidas e como foi a semana. A NutriX analisa a tendência, não uma pesagem isolada, e ajusta aos poucos.",
  },
];

const metodo = [
  {
    icone: Flame,
    titulo: "Taxa metabólica basal",
    texto: "Equação de Mifflin-St Jeor, a mais usada na prática clínica, ou Katch-McArdle quando você informa o percentual de gordura.",
  },
  {
    icone: Activity,
    titulo: "Gasto energético total",
    texto: "Sua basal multiplicada pelo fator do seu nível de atividade, considerando trabalho, rotina e exercícios.",
  },
  {
    icone: Target,
    titulo: "Meta pelo objetivo",
    texto: "Déficit ou superávit moderado, com limites de segurança e um piso mínimo de calorias que nunca é ultrapassado.",
  },
  {
    icone: Wheat,
    titulo: "Macros individualizados",
    texto: "Proteína em gramas por quilo, gordura dentro da faixa saudável e carboidratos completando a energia do seu dia.",
  },
  {
    icone: Leaf,
    titulo: "Fibras",
    texto: "Meta de fibras proporcional às suas calorias, para saciedade e bom funcionamento do intestino.",
  },
  {
    icone: Droplets,
    titulo: "Água",
    texto: "Meta diária de hidratação pelo seu peso, com acréscimo para quem tem rotina mais ativa.",
  },
];

const dias = [
  {
    dia: "Seg",
    refeicoes: ["Iogurte natural com aveia e banana", "Arroz, feijão, frango grelhado e salada", "Pão integral com ovos mexidos", "Omelete de legumes e batata-doce"],
  },
  {
    dia: "Ter",
    refeicoes: ["Tapioca com queijo branco", "Macarrão integral com carne moída", "Fruta com pasta de amendoim", "Peixe assado com purê de mandioquinha"],
  },
  {
    dia: "Qua",
    refeicoes: ["Cuscuz com ovo", "Arroz, lentilha, patinho e legumes", "Vitamina de frutas", "Sopa de legumes com frango desfiado"],
  },
  {
    dia: "Qui",
    refeicoes: ["Pão francês com requeijão light", "Escondidinho de mandioca com frango", "Iogurte com granola", "Wrap integral de atum"],
  },
  {
    dia: "Sex",
    refeicoes: ["Crepioca com queijo", "Arroz, feijão, tilápia e salada", "Mix de frutas", "Frango xadrez com arroz integral"],
  },
  {
    dia: "Sáb",
    refeicoes: ["Panqueca de banana e aveia", "Strogonoff de frango leve com arroz", "Torrada com cottage", "Refeição livre (opcional)"],
    livre: 3,
  },
  {
    dia: "Dom",
    refeicoes: ["Pão integral com queijo branco e fruta", "Carne assada com arroz, feijão e abóbora", "Iogurte com morango", "Caldo de legumes com frango"],
  },
] as { dia: string; refeicoes: string[]; livre?: number }[];

const nomesRefeicao = ["Café da manhã", "Almoço", "Lanche", "Jantar"];

const regras = [
  {
    icone: Ban,
    titulo: "O que você rejeita não aparece. Nunca.",
    texto:
      "Disse que não come berinjela? Ela não aparece em nenhuma refeição, em nenhuma opção e em nenhuma substituição. Alergias e intolerâncias são tratadas como restrições obrigatórias.",
  },
  {
    icone: Scale,
    titulo: "Contas conferidas, não inventadas",
    texto:
      "A inteligência artificial escolhe combinações de alimentos. As calorias e os macros são calculados por código, a partir da tabela TACO, e conferidos antes de o plano chegar até você.",
  },
  {
    icone: RefreshCw,
    titulo: "Opções realmente equivalentes",
    texto:
      "As duas opções de cada refeição têm calorias e macros muito próximos. Você escolhe a que preferir sem sair da meta do dia.",
  },
  {
    icone: Sparkles,
    titulo: "Whey só se você usa e gosta",
    texto:
      "Suplemento não é obrigatório. Ele só entra no seu plano se você disser que já usa e gosta. Caso contrário, a proteína vem da comida.",
  },
  {
    icone: Clock,
    titulo: "Ajustes graduais",
    texto:
      "Uma pesagem fora da curva não muda nada. A NutriX olha a tendência de pelo menos duas semanas e faz mudanças pequenas e seguras.",
  },
  {
    icone: HeartPulse,
    titulo: "Revisão de nutricionista em todo plano",
    texto:
      "Todo plano é revisado por um nutricionista antes de chegar até você. A NutriX não faz diagnóstico nem promete resultados, e em caso de doença ou gestação orientamos um atendimento individual.",
  },
];

const objetivos = [
  "Emagrecimento",
  "Perda de gordura preservando massa magra",
  "Ganho de massa muscular",
  "Hipertrofia com controle de gordura",
  "Manutenção do peso",
  "Reeducação alimentar",
  "Melhorar a qualidade da alimentação",
];

type Celula = boolean | "parcial";
const comparativo: { item: string; nutrix: Celula; internet: Celula; planilha: Celula }[] = [
  { item: "Plano revisado por nutricionista", nutrix: true, internet: false, planilha: false },
  { item: "Calculado para o seu corpo e objetivo", nutrix: true, internet: false, planilha: "parcial" },
  { item: "Respeita o que você não come", nutrix: true, internet: false, planilha: "parcial" },
  { item: "Valores conferidos pela tabela TACO", nutrix: true, internet: false, planilha: "parcial" },
  { item: "2 opções equivalentes por refeição", nutrix: true, internet: false, planilha: false },
  { item: "Medidas caseiras e modo de preparo", nutrix: true, internet: "parcial", planilha: false },
  { item: "Ajusta conforme a sua evolução", nutrix: true, internet: false, planilha: false },
  { item: "Tira dúvidas 24 horas", nutrix: true, internet: false, planilha: false },
];

const incluso = [
  "Todo plano revisado por nutricionista",
  "Questionário completo e cálculo das suas metas",
  "Plano alimentar personalizado de 7 dias, de segunda a domingo",
  "Refeição livre semanal opcional, no dia que você escolher",
  "2 opções equivalentes em cada refeição",
  "Gramas, medidas caseiras e macros por refeição e por dia",
  "Modo de preparo e foto de cada prato",
  "Substituições inteligentes",
  "Luna, assistente disponível 24 horas",
  "Acompanhamento semanal com ajustes conforme sua evolução",
  "Histórico completo de peso, medidas e planos",
];

const perguntas = [
  {
    p: "Tem nutricionista acompanhando o meu plano?",
    r: "Sim. Todo plano montado pela NutriX é revisado por um nutricionista antes de ser liberado para você, e cada novo ajuste passa pela mesma revisão. Para doenças, gestação ou uso de medicamentos, recomendamos também uma consulta individual.",
  },
  {
    p: "Como as calorias e os macros são calculados?",
    r: "Usamos a equação de Mifflin-St Jeor (ou Katch-McArdle, se você informar seu percentual de gordura) para a taxa metabólica basal, aplicamos o fator de atividade e ajustamos pelo seu objetivo. Os valores dos alimentos vêm da Tabela Brasileira de Composição de Alimentos (TACO), e todo total é conferido por código.",
  },
  {
    p: "E se eu não gostar de algum alimento?",
    r: "Basta informar no questionário ou depois, na sua área. O alimento rejeitado sai de todas as refeições, opções e substituições.",
  },
  {
    p: "Tenho alergia ou intolerância. A NutriX respeita?",
    r: "Sim. Alergias e intolerâncias informadas viram restrições obrigatórias. Mesmo assim, sempre confira rótulos e, em caso de alergia grave, siga a orientação do seu médico.",
  },
  {
    p: "Preciso tomar suplemento?",
    r: "Não. O whey só entra no plano se você disser que usa e gosta. A NutriX não indica outros suplementos.",
  },
  {
    p: "O que é a refeição livre?",
    r: "É opcional. No questionário você diz se quer uma refeição livre por semana e escolhe o dia. A NutriX monta o plano já contando com ela, e os outros dias seguem normalmente. Se não quiser, os 7 dias vêm completos, de segunda a domingo.",
  },
  {
    p: "Quem é a Luna?",
    r: "A Luna é a assistente da NutriX. Ela explica seu plano, sugere trocas equivalentes e tira dúvidas a qualquer hora. Ela não muda sua dieta sozinha e encaminha questões clínicas para um profissional.",
  },
  {
    p: "A NutriX monta treinos?",
    r: "Não. A NutriX cuida só da sua alimentação. O seu nível de atividade entra no cálculo, mas o treino fica com o seu profissional de educação física.",
  },
  {
    p: "Como funciona o pagamento?",
    r: `A assinatura custa R$ ${PRECO} por mês, cobrada automaticamente no cartão com pagamento processado pela Stripe. Não há fidelidade.`,
  },
  {
    p: "Posso cancelar quando quiser?",
    r: "Sim. Você cancela pela sua área de assinante, em poucos cliques, e mantém o acesso até o fim do período já pago.",
  },
  {
    p: "Meus dados ficam seguros?",
    r: "Sim. Seus dados ficam em servidores no Brasil, protegidos por regras de acesso que garantem que só você vê suas informações. Tratamos tudo conforme a LGPD e você pode pedir a exclusão a qualquer momento.",
  },
];

/* ------------------------------------------------------------------ */
/* Peças visuais                                                       */
/* ------------------------------------------------------------------ */

function Selo({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-emerald-300">
      {children}
    </span>
  );
}

function SeloClaro({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-700/15 bg-emerald-700/5 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-emerald-800">
      {children}
    </span>
  );
}

function BarraMacro({ nome, valor, meta, cor }: { nome: string; valor: number; meta: number; cor: string }) {
  const pct = Math.min(100, Math.round((valor / meta) * 100));
  return (
    <div>
      <div className="flex justify-between text-[11px] text-zinc-400">
        <span>{nome}</span>
        <span className="text-zinc-200">
          {valor} g <span className="text-zinc-500">/ {meta} g</span>
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-white/10">
        <div className={`h-1.5 rounded-full ${cor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function MockupPlano() {
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500/30 via-lime-300/10 to-transparent blur-2xl" />
      <div className="relative rounded-[2rem] border border-white/10 bg-zinc-900/80 p-5 shadow-2xl shadow-black/50 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-zinc-500">Terça · Dia 2</p>
            <p className="text-lg font-semibold text-white">Almoço</p>
          </div>
          <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-[11px] font-medium text-emerald-300">
            Conferido pela TACO
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-2 text-center font-medium text-emerald-200">
            Opção A
          </div>
          <div className="rounded-xl border border-white/10 p-2 text-center text-zinc-400">Opção B</div>
        </div>

        <ul className="mt-4 space-y-2.5 text-sm">
          {[
            ["Arroz branco cozido", "120 g", "4 col. de sopa"],
            ["Feijão carioca cozido", "86 g", "1 concha média"],
            ["Peito de frango grelhado", "110 g", "1 filé médio"],
            ["Salada de folhas e tomate", "à vontade", "1 prato raso"],
            ["Azeite de oliva", "5 g", "1 col. de chá"],
          ].map(([nome, g, medida]) => (
            <li key={nome} className="flex items-start justify-between gap-3">
              <span className="text-zinc-200">{nome}</span>
              <span className="text-right">
                <span className="block font-medium text-white">{g}</span>
                <span className="block text-[11px] text-zinc-500">{medida}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-2xl bg-white/5 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-zinc-400">Total da refeição</span>
            <span className="text-xl font-semibold text-white">
              458 <span className="text-xs font-normal text-zinc-400">kcal</span>
            </span>
          </div>
          <div className="mt-3 space-y-2.5">
            <BarraMacro nome="Proteínas" valor={43} meta={45} cor="bg-emerald-400" />
            <BarraMacro nome="Carboidratos" valor={50} meta={52} cor="bg-lime-300" />
            <BarraMacro nome="Gorduras" valor={10} meta={11} cor="bg-amber-300" />
          </div>
        </div>
        <p className="mt-3 text-center text-[10px] text-zinc-500">Exemplo ilustrativo da tela do plano</p>
      </div>

      <div className="absolute -left-10 -bottom-14 hidden rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] uppercase tracking-widest text-zinc-500">Meta do dia</p>
        <p className="text-sm font-semibold text-white">1.850 kcal · 2,4 L de água</p>
      </div>
    </div>
  );
}

function MockupLuna() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-emerald-400/20 to-transparent blur-2xl" />
      <div className="relative rounded-[1.75rem] border border-white/10 bg-zinc-900 p-5 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-emerald-600 text-sm font-bold text-zinc-950">
            L
          </div>
          <div>
            <p className="font-semibold text-white">Luna</p>
            <p className="flex items-center gap-1.5 text-xs text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> disponível agora
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-emerald-500 px-4 py-2.5 text-zinc-950">
            Não tenho frango em casa hoje. O que coloco no almoço?
          </p>
          <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-white/5 px-4 py-2.5 text-zinc-200">
            Você pode usar 100 g de patinho moído ou 130 g de filé de tilápia. As duas trocas mantêm a proteína
            da refeição. Quer que eu registre a substituição?
          </p>
          <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-emerald-500 px-4 py-2.5 text-zinc-950">
            Patinho! E quanto é 100 g em medida caseira?
          </p>
          <p className="max-w-[85%] rounded-2xl rounded-bl-md bg-white/5 px-4 py-2.5 text-zinc-200">
            Mais ou menos 3 colheres de sopa cheias, já cozido. Registrei aqui ✔
          </p>
        </div>
        <p className="mt-4 text-center text-[10px] text-zinc-500">Exemplo ilustrativo de conversa</p>
      </div>
    </div>
  );
}

function GraficoTendencia() {
  // Pesagens fictícias com oscilação diária e tendência suave.
  const pontos = [82.4, 82.9, 82.1, 81.8, 82.3, 81.5, 81.2, 81.6, 80.9, 80.7, 81.1, 80.4, 80.2, 80.5];
  const max = 83.2;
  const min = 79.8;
  const w = 320;
  const h = 140;
  const x = (i: number) => 16 + (i * (w - 32)) / (pontos.length - 1);
  const y = (v: number) => 12 + ((max - v) / (max - min)) * (h - 24);
  const ini = 82.45;
  const fim = 80.25;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Gráfico ilustrativo de pesagens com linha de tendência">
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="16" x2={w - 16} y1={12 + (i * (h - 24)) / 3} y2={12 + (i * (h - 24)) / 3} stroke="#e4e4e7" strokeDasharray="3 4" />
      ))}
      <line x1={x(0)} y1={y(ini)} x2={x(pontos.length - 1)} y2={y(fim)} stroke="#059669" strokeWidth="3" strokeLinecap="round" />
      {pontos.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="#fff" stroke="#a1a1aa" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function CelulaComparativo({ v }: { v: Celula }) {
  if (v === true) return <Check className="mx-auto h-5 w-5 text-emerald-600" aria-label="Sim" />;
  if (v === "parcial") return <Minus className="mx-auto h-5 w-5 text-zinc-400" aria-label="Em parte" />;
  return <X className="mx-auto h-5 w-5 text-zinc-300" aria-label="Não" />;
}

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export default function Inicio() {
  return (
    <div className={`min-h-screen bg-[#f7f6f2] text-zinc-900`}>
      {/* Navegação */}
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="mx-auto mt-3 flex h-14 max-w-6xl items-center justify-between rounded-full border border-white/10 bg-zinc-950/70 px-5 text-white shadow-lg shadow-black/20 backdrop-blur-xl sm:mx-auto mx-3">
          <Link href="/" aria-label="NutriX, página inicial" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-6 w-auto sm:h-7" />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <a href="#metodo" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
              Método
            </a>
            <a href="#cardapio" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
              Cardápio
            </a>
            <a href="#luna" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
              Luna
            </a>
            <a href="#preco" className="hidden px-3 py-2 text-zinc-300 hover:text-white md:block">
              Preço
            </a>
            <Link href="/entrar" className="px-3 py-2 text-zinc-200 hover:text-white">
              Entrar
            </Link>
            <Link
              href={LINK_CTA}
              className="rounded-full bg-emerald-400 px-4 py-2 font-semibold text-zinc-950 transition hover:bg-emerald-300"
            >
              Assinar
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-zinc-950 text-white">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
            <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-lime-300/10 blur-[100px]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-36 lg:grid-cols-[1.1fr_0.9fr] lg:pb-32 lg:pt-44">
            <div>
              <Selo>
                <Sparkles className="h-3.5 w-3.5" aria-hidden /> Nutrição personalizada com inteligência
              </Selo>
              <h1 className="mt-7 font-[family-name:var(--font-inter)] font-bold text-5xl leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
                Sua dieta, feita sob medida.{" "}
                <span className="bg-gradient-to-r from-emerald-300 via-lime-200 to-emerald-400 bg-clip-text text-transparent">
                  Com as contas certas.
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-zinc-300">
                A NutriX calcula suas metas a partir do seu corpo, objetivo e rotina e monta um cardápio de 7 dias, de segunda a domingo, com
                comida de verdade, do jeito que você gosta. Cada grama é conferida na tabela brasileira de alimentos e
                todo plano é revisado por um nutricionista.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={LINK_CTA}
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400 px-8 py-4 text-base font-semibold text-zinc-950 shadow-[0_0_40px_-8px] shadow-emerald-400/60 transition hover:bg-emerald-300"
                >
                  Montar meu plano por R$ {PRECO}/mês
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <a href="#como-funciona" className="inline-flex items-center justify-center px-6 py-4 font-medium text-zinc-300 hover:text-white">
                  Ver como funciona
                </a>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-400">
                {["Plano revisado por nutricionista", "Acompanhamento semanal", "Sem fidelidade", "Dados no Brasil, conforme a LGPD", "Base de alimentos TACO"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <MockupPlano />
          </div>

          {/* Números */}
          <div className="relative border-t border-white/10 bg-white/[0.02]">
            <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-5 py-10 lg:grid-cols-4">
              {numeros.map((n) => (
                <div key={n.rotulo} className="px-2 text-center lg:border-l lg:border-white/10 lg:first:border-l-0">
                  <dt className="font-[family-name:var(--font-inter)] font-bold text-4xl text-white sm:text-5xl">{n.valor}</dt>
                  <dd className="mt-2 text-sm text-zinc-400">{n.rotulo}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Problema */}
        <section className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <SeloClaro>O problema</SeloClaro>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                Dieta pronta da internet não foi feita para você.
              </h2>
            </div>
            <div className="space-y-6 text-lg leading-relaxed text-zinc-600">
              <p>
                Cardápio genérico ignora seu peso, sua rotina, seu horário de trabalho e, principalmente, o que você
                gosta de comer. Resultado: você segue por alguns dias e desiste.
              </p>
              <p>
                A NutriX parte de você. Calcula as suas necessidades, monta refeições com alimentos que você aceita e te
                dá duas opções equivalentes em cada uma, para você ter liberdade sem sair da meta.
              </p>
              <p className="font-medium text-zinc-900">
                Simples por fora, criteriosa por dentro.
              </p>
            </div>
          </div>
        </section>

        {/* Acompanhamento profissional */}
        <section className="px-5 pb-24 lg:pb-32">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-zinc-950 px-8 py-14 text-white sm:px-14 lg:py-20">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/25 blur-[100px]" />
            <div className="relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <Selo>
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden /> Acompanhamento profissional
                </Selo>
                <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                  Todo plano passa pelas mãos de um nutricionista.
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-zinc-300">
                  A tecnologia faz o trabalho pesado e um profissional revisa o resultado. Nenhum cardápio é liberado
                  sem essa revisão, e cada ajuste da sua dieta passa pelo mesmo cuidado.
                </p>
              </div>
              <ol className="grid gap-4">
                {[
                  { icone: Sparkles, t: "A inteligência artificial monta", d: "Combinações variadas com os alimentos que você gosta e aceita." },
                  { icone: Calculator, t: "O motor de cálculo confere", d: "Calorias, macros, equivalência das opções e restrições pela tabela TACO." },
                  { icone: BadgeCheck, t: "O nutricionista revisa e aprova", d: "Só depois disso o plano chega até você, e o mesmo vale para cada ajuste." },
                ].map(({ icone: Icone, t, d }, i) => (
                  <li key={t} className={`flex gap-4 rounded-3xl border p-6 ${i === 2 ? "border-emerald-400/40 bg-emerald-400/10" : "border-white/10 bg-white/[0.03]"}`}>
                    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-white/5 text-emerald-300">
                      <Icone className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <p className="font-semibold">{t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-400">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="scroll-mt-24 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="max-w-2xl">
              <SeloClaro>Como funciona</SeloClaro>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                Do questionário ao prato em quatro passos.
              </h2>
            </div>
            <ol className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {passos.map(({ icone: Icone, titulo, texto }, i) => (
                <li key={titulo} className="group relative rounded-3xl border border-zinc-200 bg-[#f7f6f2] p-7 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-950 text-emerald-400">
                      <Icone className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="font-[family-name:var(--font-inter)] font-bold text-5xl text-zinc-200">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-semibold">{titulo}</h3>
                  <p className="mt-3 leading-relaxed text-zinc-600">{texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Método */}
        <section id="metodo" className="scroll-mt-24 bg-zinc-950 text-white">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Selo>O método NutriX</Selo>
                <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                  Ciência da nutrição, aplicada aos seus números.
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-zinc-400">
                  Nada de chute. Cada meta do seu plano sai de equações reconhecidas e de regras de segurança, e cada
                  alimento tem seus valores conferidos na Tabela Brasileira de Composição de Alimentos.
                </p>
                <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                  <p className="text-xs uppercase tracking-widest text-zinc-500">Exemplo de metas calculadas</p>
                  <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                    {[
                      ["1.850", "kcal/dia"],
                      ["140 g", "proteína"],
                      ["2,4 L", "água"],
                      ["195 g", "carboidratos"],
                      ["57 g", "gorduras"],
                      ["26 g", "fibras"],
                    ].map(([v, r]) => (
                      <div key={r} className="rounded-2xl bg-white/5 px-2 py-3">
                        <p className="text-lg font-semibold text-white">{v}</p>
                        <p className="text-xs text-zinc-400">{r}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] text-zinc-500">Valores ilustrativos. Os seus são calculados a partir das suas respostas.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {metodo.map(({ icone: Icone, titulo, texto }) => (
                  <div key={titulo} className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-7">
                    <Icone className="h-6 w-6 text-emerald-400" aria-hidden />
                    <h3 className="mt-5 text-lg font-semibold">{titulo}</h3>
                    <p className="mt-2 leading-relaxed text-zinc-400">{texto}</p>
                  </div>
                ))}
                <div className="rounded-3xl border border-emerald-400/30 bg-emerald-400/10 p-7 sm:col-span-2">
                  <div className="flex items-start gap-4">
                    <Database className="mt-1 h-6 w-6 flex-none text-emerald-300" aria-hidden />
                    <div>
                      <h3 className="text-lg font-semibold">A IA escolhe, o código confere, o nutricionista aprova</h3>
                      <p className="mt-2 leading-relaxed text-zinc-300">
                        A inteligência artificial monta combinações saborosas e variadas. Depois, um motor de cálculo
                        soma cada alimento pela tabela TACO, confere as metas do dia, a equivalência das opções e as suas
                        restrições. Por fim, um nutricionista revisa e aprova o plano antes de ele chegar até você.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cardápio de 7 dias */}
        <section id="cardapio" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-24 lg:py-32">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <SeloClaro>Seu cardápio</SeloClaro>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                Segunda a domingo, comida de verdade.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-zinc-600">
                Seu plano cobre os 7 dias da semana, com refeições brasileiras e ingredientes fáceis de achar. Cada
                refeição tem duas opções equivalentes, gramas, medidas caseiras, modo de preparo e foto.
              </p>
            </div>
            <p className="text-sm text-zinc-500">Exemplo ilustrativo. O seu é montado com base nas suas respostas.</p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dias.map(({ dia, refeicoes, livre }) => (
              <div key={dia} className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-inter)] font-bold text-2xl">{dia}</span>
                  <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500">4 refeições · 2 opções</span>
                </div>
                <ul className="mt-5 space-y-3">
                  {refeicoes.map((r, i) => (
                    <li key={r} className="flex gap-3">
                      <span className={`mt-1.5 h-2 w-2 flex-none rounded-full ${livre === i ? "bg-amber-400" : "bg-emerald-500"}`} />
                      <div>
                        <p className="text-xs uppercase tracking-wider text-zinc-400">{nomesRefeicao[i]}</p>
                        <p className={livre === i ? "font-medium text-amber-700" : "text-zinc-800"}>{r}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="flex flex-col justify-between rounded-3xl border border-amber-200 bg-amber-50 p-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">Refeição livre</span>
                <p className="mt-3 text-lg font-bold text-zinc-900">Opcional e no dia que você escolher.</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                  No questionário você marca se quer uma refeição livre por semana e em qual dia. A NutriX monta o plano
                  contando com ela. Se não quiser, os 7 dias vêm completos.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { icone: Scale, t: "Gramas e medidas caseiras", d: "120 g de arroz = 4 colheres de sopa. Cru ou cozido sempre indicado." },
              { icone: ChefHat, t: "Modo de preparo", d: "Passo a passo simples, pensado para a rotina corrida." },
              { icone: RefreshCw, t: "Trocas inteligentes", d: "Faltou um ingrediente? Troque por um equivalente sem sair da meta." },
            ].map(({ icone: Icone, t, d }) => (
              <div key={t} className="flex gap-4 rounded-3xl bg-zinc-950 p-6 text-white">
                <Icone className="h-6 w-6 flex-none text-emerald-400" aria-hidden />
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Regras */}
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="mx-auto max-w-3xl text-center">
              <SeloClaro>Nossos compromissos</SeloClaro>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                Regras que o seu plano nunca quebra.
              </h2>
            </div>
            <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-200 md:grid-cols-2 lg:grid-cols-3">
              {regras.map(({ icone: Icone, titulo, texto }) => (
                <div key={titulo} className="bg-white p-8">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Icone className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{titulo}</h3>
                  <p className="mt-2 leading-relaxed text-zinc-600">{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Luna */}
        <section id="luna" className="scroll-mt-24 relative overflow-hidden bg-zinc-950 text-white">
          <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 py-24 lg:grid-cols-2 lg:py-32">
            <div>
              <Selo>
                <MessageCircle className="h-3.5 w-3.5" aria-hidden /> Assistente 24h
              </Selo>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                Conheça a Luna. Ela está com você em cada refeição.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-zinc-400">
                Dúvida sobre quantidade, troca de ingrediente ou como preparar um prato? A Luna responde na hora, de dia
                ou de madrugada, sempre com base no seu plano.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Explica seu plano e suas metas em linguagem simples",
                  "Sugere substituições equivalentes na hora",
                  "Converte gramas em medidas caseiras",
                  "Nunca altera sua dieta sem você saber",
                  "Encaminha dúvidas clínicas para um profissional de saúde",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-zinc-200">
                    <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-400/20">
                      <Check className="h-3 w-3 text-emerald-300" aria-hidden />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <MockupLuna />
          </div>
        </section>

        {/* Evolução */}
        <section className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div className="order-2 rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm lg:order-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold">Suas pesagens</p>
                <span className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="h-0.5 w-5 rounded bg-emerald-600" /> tendência
                </span>
              </div>
              <div className="mt-6">
                <GraficoTendencia />
              </div>
              <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">Análise da NutriX</p>
                <p className="mt-1 text-emerald-800">
                  A tendência das últimas semanas está dentro do esperado para o seu objetivo. Nenhum ajuste necessário
                  agora.
                </p>
              </div>
              <p className="mt-3 text-center text-[11px] text-zinc-400">Gráfico ilustrativo</p>
            </div>
            <div className="order-1 lg:order-2">
              <SeloClaro>Acompanhamento contínuo</SeloClaro>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                O peso oscila. O seu plano não entra em pânico.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-zinc-600">
                Retenção de líquido, sal, sono e ciclo menstrual mexem na balança todos os dias. Por isso a NutriX olha a
                tendência de várias pesagens, considera como foi a sua adesão e só então decide se é hora de ajustar.
              </p>
              <ul className="mt-8 space-y-3 text-zinc-700">
                {[
                  "Mínimo de três pesagens em duas semanas antes de qualquer ajuste",
                  "Mudanças pequenas e graduais nas calorias",
                  "Se a adesão foi baixa, primeiro ajudamos você a seguir o plano",
                  "Histórico completo de peso, medidas e planos anteriores",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 flex-none text-emerald-600" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Para quem é */}
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
              <div>
                <SeloClaro>Para quem é</SeloClaro>
                <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                  Um plano para cada objetivo.
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-zinc-600">
                  Escolha o seu objetivo no questionário. A NutriX ajusta calorias, proteínas e a distribuição das
                  refeições para ele.
                </p>
                <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
                  A NutriX é indicada para adultos saudáveis. Gestantes, lactantes, menores de idade e pessoas com
                  doenças como diabetes, doença renal ou transtornos alimentares devem ter acompanhamento profissional.
                </p>
              </div>
              <div className="flex flex-wrap content-start gap-3">
                {objetivos.map((o) => (
                  <span key={o} className="rounded-full border border-zinc-200 bg-[#f7f6f2] px-5 py-3 text-base text-zinc-800">
                    {o}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Comparativo */}
        <section className="mx-auto max-w-5xl px-5 py-24 lg:py-32">
          <div className="text-center">
            <SeloClaro>Comparativo</SeloClaro>
            <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
              Por que a NutriX é diferente.
            </h2>
          </div>
          <div className="mt-14 overflow-x-auto rounded-3xl border border-zinc-200 bg-white shadow-sm">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-zinc-200">
                  <th className="p-5 text-left font-medium text-zinc-500">Recurso</th>
                  <th className="bg-zinc-950 p-5 text-center font-semibold text-white">
                    <span className="tracking-[0.2em]">NUTRIX</span>
                  </th>
                  <th className="p-5 text-center font-medium text-zinc-500">Dieta da internet</th>
                  <th className="p-5 text-center font-medium text-zinc-500">Planilha por conta própria</th>
                </tr>
              </thead>
              <tbody>
                {comparativo.map((l) => (
                  <tr key={l.item} className="border-b border-zinc-100 last:border-0">
                    <td className="p-5 text-zinc-800">{l.item}</td>
                    <td className="bg-zinc-950/[0.03] p-5">
                      <CelulaComparativo v={l.nutrix} />
                    </td>
                    <td className="p-5">
                      <CelulaComparativo v={l.internet} />
                    </td>
                    <td className="p-5">
                      <CelulaComparativo v={l.planilha} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Segurança */}
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-28">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { icone: ServerCog, t: "Servidores no Brasil", d: "Seus dados ficam armazenados em São Paulo." },
                { icone: Lock, t: "Só você acessa", d: "Regras de acesso no banco garantem que ninguém vê os dados de outra pessoa." },
                { icone: ShieldCheck, t: "Conforme a LGPD", d: "Consentimento claro, uso só para o seu plano e exclusão quando você pedir." },
              ].map(({ icone: Icone, t, d }) => (
                <div key={t} className="flex gap-4 rounded-3xl border border-zinc-200 p-7">
                  <Icone className="h-6 w-6 flex-none text-emerald-700" aria-hidden />
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="mt-1 leading-relaxed text-zinc-600">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preço */}
        <section id="preco" className="scroll-mt-24 relative overflow-hidden bg-zinc-950 text-white">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/25 blur-[140px]" />
          <div className="relative mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="mx-auto max-w-2xl text-center">
              <Selo>Assinatura</Selo>
              <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
                Tudo isso por menos de {"R$\u00a0" + PRECO_DIA} por dia.
              </h2>
            </div>
            <div className="mx-auto mt-14 max-w-lg rounded-[2rem] bg-gradient-to-b from-emerald-300/60 via-white/10 to-white/5 p-px">
              <div className="rounded-[2rem] bg-zinc-900 p-8 sm:p-10">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold">NutriX mensal</p>
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-300">Plano completo</span>
                </div>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="text-lg text-zinc-400">R$</span>
                  <span className="font-[family-name:var(--font-inter)] font-bold text-7xl">{PRECO}</span>
                  <span className="text-zinc-400">/mês</span>
                </p>
                <p className="mt-2 text-sm text-zinc-400">Cobrança automática no cartão. Cancele quando quiser.</p>
                <ul className="mt-8 space-y-3.5">
                  {incluso.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-zinc-200">
                      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-400/20">
                        <Check className="h-3 w-3 text-emerald-300" aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href={LINK_CTA}
                  className="mt-10 flex items-center justify-center gap-2 rounded-full bg-emerald-400 px-8 py-4 text-lg font-semibold text-zinc-950 transition hover:bg-emerald-300"
                >
                  Assinar agora <ArrowRight className="h-5 w-5" aria-hidden />
                </Link>
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-zinc-500">
                  <Lock className="h-3.5 w-3.5" aria-hidden /> Pagamento seguro processado pela Stripe
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-5 py-24 lg:py-32">
          <div className="text-center">
            <SeloClaro>Dúvidas</SeloClaro>
            <h2 className="mt-6 font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-5xl">
              Perguntas frequentes.
            </h2>
          </div>
          <div className="mt-14 divide-y divide-zinc-200 rounded-3xl border border-zinc-200 bg-white">
            {perguntas.map(({ p, r }) => (
              <details key={p} className="group px-6 py-5 sm:px-8">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {p}
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 leading-relaxed text-zinc-600">{r}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="px-5 pb-24">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-600 via-emerald-700 to-zinc-950 px-8 py-16 text-center text-white sm:px-16 sm:py-24">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-lime-300/20 blur-3xl" />
            <h2 className="relative mx-auto max-w-3xl font-[family-name:var(--font-inter)] font-bold text-4xl leading-tight tracking-tight sm:text-6xl">
              Comece hoje a comer do seu jeito, com método.
            </h2>
            <p className="relative mx-auto mt-6 max-w-xl text-lg text-emerald-50/80">
              Responda o questionário em poucos minutos e receba seu plano de 7 dias.
            </p>
            <Link
              href={LINK_CTA}
              className="relative mt-10 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-zinc-950 transition hover:bg-emerald-50"
            >
              Quero meu plano por R$ {PRECO}/mês <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-zinc-950 text-zinc-400">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-8 w-auto" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              Nutrição personalizada com cálculos reconhecidos e valores da Tabela Brasileira de Composição de Alimentos.
            </p>
          </div>
          <div className="text-sm">
            <p className="font-semibold text-white">Produto</p>
            <ul className="mt-4 space-y-2">
              <li><a href="#metodo" className="hover:text-white">Método</a></li>
              <li><a href="#cardapio" className="hover:text-white">Cardápio</a></li>
              <li><a href="#luna" className="hover:text-white">Luna</a></li>
              <li><a href="#preco" className="hover:text-white">Preço</a></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-semibold text-white">Conta</p>
            <ul className="mt-4 space-y-2">
              <li><Link href="/entrar" className="hover:text-white">Entrar</Link></li>
              <li><Link href={LINK_CTA} className="hover:text-white">Assinar</Link></li>
              <li><Link href="/app" className="hover:text-white">Área do assinante</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" aria-hidden /> Dados protegidos conforme a LGPD.
            </p>
            <p>Todos os planos são revisados por nutricionista. Em caso de condição clínica, procure também atendimento individual.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
