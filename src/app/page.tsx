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
import Efeitos from "@/components/cinema/Efeitos";
import Fundo from "@/components/cinema/Fundo";
import Palavras from "@/components/cinema/Palavras";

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

const TITULO = "font-[family-name:var(--font-inter)] font-bold tracking-[-0.035em]";
const H2 = `${TITULO} text-4xl leading-[1.05] sm:text-5xl lg:text-6xl`;

function Selo({ children }: { children: React.ReactNode }) {
  return (
    <span className="nx-selo">
      <span className="nx-ponto" aria-hidden />
      {children}
    </span>
  );
}

function Cabecalho({ selo, titulo, destaque, texto, centro }: { selo: string; titulo: string; destaque?: string; texto?: string; centro?: boolean }) {
  return (
    <div data-revelar className={centro ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <Selo>{selo}</Selo>
      <h2 className={`mt-6 ${H2}`}>
        <span className="nx-texto-prata">{titulo}</span>
        {destaque && (
          <>
            {" "}
            <span className="nx-texto-luz">{destaque}</span>
          </>
        )}
      </h2>
      {texto && <p className={`mt-6 text-lg leading-relaxed text-zinc-400 ${centro ? "mx-auto max-w-2xl" : ""}`}>{texto}</p>}
    </div>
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
      <div className="mt-1 h-1.5 rounded-full bg-white/[0.07]">
        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: cor, boxShadow: `0 0 12px ${cor}` }} />
      </div>
    </div>
  );
}

function MockupPlano() {
  return (
    <div className="relative mx-auto w-full max-w-sm [perspective:1400px]">
      {/* Órbitas e halo */}
      <div className="nx-orbita gira pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2" aria-hidden />
      <div className="nx-orbita gira lenta pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2" aria-hidden />
      <div className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.25),rgba(43,214,123,0.12),transparent)] blur-2xl" aria-hidden />

      <div data-tilt="8" className="nx-entra relative" style={{ "--atraso": "500ms" } as React.CSSProperties}>
        <div className="nx-borda nx-vidro-forte nx-scan relative rounded-[2rem] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">Terça · Dia 2</p>
              <p className="text-lg font-semibold text-white">Almoço</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-nx-verde shadow-[0_0_8px_#2bd67b]" /> Conferido pela TACO
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-black/40 p-1 text-xs">
            <div className="rounded-lg bg-white/10 p-2 text-center font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">Opção A</div>
            <div className="p-2 text-center text-zinc-500">Opção B</div>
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
                <span className="text-zinc-300">{nome}</span>
                <span className="text-right">
                  <span className="block font-medium text-white">{g}</span>
                  <span className="block text-[11px] text-zinc-500">{medida}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-2xl border border-white/5 bg-white/[0.04] p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-zinc-400">Total da refeição</span>
              <span className="text-xl font-semibold text-white">
                458 <span className="text-xs font-normal text-zinc-400">kcal</span>
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              <BarraMacro nome="Proteínas" valor={43} meta={45} cor="#2bd67b" />
              <BarraMacro nome="Carboidratos" valor={50} meta={52} cor="#38bdf8" />
              <BarraMacro nome="Gorduras" valor={10} meta={11} cor="#8b7cf6" />
            </div>
          </div>
          <p className="mt-3 text-center text-[10px] text-zinc-600">Exemplo ilustrativo da tela do plano</p>
        </div>

        {/* Cartões flutuantes */}
        <div className="nx-flutua nx-vidro-forte absolute -left-16 bottom-28 hidden rounded-2xl px-4 py-3 sm:block" style={{ transform: "translateZ(60px)" }}>
          <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Meta do dia</p>
          <p className="text-sm font-semibold text-white">1.850 kcal · 2,4 L de água</p>
        </div>
        <div className="nx-flutua atraso nx-vidro-forte absolute -right-12 -top-7 hidden items-center gap-2 rounded-2xl px-4 py-3 lg:flex">
          <BadgeCheck className="h-4 w-4 text-nx-verde" aria-hidden />
          <p className="text-xs font-medium text-zinc-200">Revisado por nutricionista</p>
        </div>
      </div>
    </div>
  );
}

function MockupLuna() {
  const msgs: [boolean, string][] = [
    [true, "Não tenho frango em casa hoje. O que coloco no almoço?"],
    [false, "Você pode usar 100 g de patinho moído ou 130 g de filé de tilápia. As duas trocas mantêm a proteína da refeição. Quer que eu registre a substituição?"],
    [true, "Patinho! E quanto é 100 g em medida caseira?"],
    [false, "Mais ou menos 3 colheres de sopa cheias, já cozido. Registrei aqui ✔"],
  ];
  return (
    <div className="relative mx-auto w-full max-w-md" data-revelar>
      <div className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(139,124,246,0.3),rgba(56,189,248,0.12),transparent)] blur-2xl" aria-hidden />
      <div data-tilt="6" className="nx-borda nx-vidro-forte relative rounded-[1.75rem] p-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[conic-gradient(from_180deg,#2bd67b,#38bdf8,#8b7cf6,#2bd67b)] p-[2px]">
            <span className="flex h-full w-full items-center justify-center rounded-full bg-nx-tinta text-sm font-bold text-white">L</span>
          </div>
          <div>
            <p className="font-semibold text-white">Luna</p>
            <p className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="nx-ponto" /> disponível agora
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          {msgs.map(([eu, t], i) =>
            eu ? (
              <p
                key={i}
                data-revelar
                style={{ "--atraso": `${i * 350}ms` } as React.CSSProperties}
                className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-gradient-to-br from-white to-zinc-300 px-4 py-2.5 text-zinc-950 shadow-[0_10px_30px_-10px_rgba(56,189,248,0.5)]"
              >
                {t}
              </p>
            ) : (
              <p
                key={i}
                data-revelar
                style={{ "--atraso": `${i * 350}ms` } as React.CSSProperties}
                className="max-w-[85%] rounded-2xl rounded-bl-md border border-white/5 bg-white/[0.05] px-4 py-2.5 text-zinc-200"
              >
                {t}
              </p>
            ),
          )}
          <div className="flex w-16 items-center justify-center gap-1 rounded-2xl rounded-bl-md bg-white/[0.05] px-3 py-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </div>
        </div>
        <p className="mt-4 text-center text-[10px] text-zinc-600">Exemplo ilustrativo de conversa</p>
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
  const h = 150;
  const x = (i: number) => 16 + (i * (w - 32)) / (pontos.length - 1);
  const y = (v: number) => 12 + ((max - v) / (max - min)) * (h - 24);
  const ini = 82.45;
  const fim = 80.25;
  const linha = pontos.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full overflow-visible" role="img" aria-label="Gráfico ilustrativo de pesagens com linha de tendência">
      <defs>
        <linearGradient id="nx-tend" x1="0" x2="1">
          <stop offset="0" stopColor="#2bd67b" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="nx-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.25" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <filter id="nx-brilho-svg">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="16" x2={w - 16} y1={12 + (i * (h - 24)) / 3} y2={12 + (i * (h - 24)) / 3} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
      ))}
      <path d={`${linha} L${x(pontos.length - 1)},${h} L${x(0)},${h} Z`} fill="url(#nx-area)" />
      <path d={linha} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <line x1={x(0)} y1={y(ini)} x2={x(pontos.length - 1)} y2={y(fim)} stroke="url(#nx-tend)" strokeWidth="3" strokeLinecap="round" filter="url(#nx-brilho-svg)" />
      {pontos.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="3" fill="#04050a" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
      ))}
    </svg>
  );
}

function CelulaComparativo({ v }: { v: Celula }) {
  if (v === true)
    return (
      <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-nx-verde/15 ring-1 ring-nx-verde/40 shadow-[0_0_16px_-2px_rgba(43,214,123,0.6)]">
        <Check className="h-4 w-4 text-nx-verde" aria-label="Sim" />
      </span>
    );
  if (v === "parcial") return <Minus className="mx-auto h-5 w-5 text-zinc-500" aria-label="Em parte" />;
  return <X className="mx-auto h-5 w-5 text-zinc-700" aria-label="Não" />;
}

function Icone({ icone: I }: { icone: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> }) {
  return (
    <span className="relative flex h-12 w-12 flex-none items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
      <span className="absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_30%_20%,rgba(43,214,123,0.35),transparent_60%)]" />
      <I className="relative h-5 w-5" aria-hidden />
    </span>
  );
}

const atraso = (i: number) => ({ "--atraso": `${i * 90}ms` }) as React.CSSProperties;

const faixa = [
  "Mifflin-St Jeor",
  "Tabela TACO",
  "7 dias, de segunda a domingo",
  "2 opções equivalentes",
  "Medidas caseiras",
  "Luna 24h",
  "Revisão de nutricionista",
  "Dados no Brasil · LGPD",
  "Trocas inteligentes",
  "Ajustes graduais",
];

/* ------------------------------------------------------------------ */
/* Página                                                              */
/* ------------------------------------------------------------------ */

export default function Inicio() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-nx-tinta text-white">
      <Fundo />
      <Efeitos />

      {/* Navegação */}
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="nx-entra nx-barra mx-3 mt-3 flex h-14 items-center justify-between rounded-full px-5 sm:mx-auto sm:max-w-6xl">
          <Link href="/" aria-label="NutriX, página inicial" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-5 w-auto sm:h-6" />
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            {[
              ["#metodo", "Método"],
              ["#cardapio", "Cardápio"],
              ["#luna", "Luna"],
              ["#preco", "Preço"],
            ].map(([h, t]) => (
              <a key={h} href={h} className="hidden rounded-full px-3 py-2 text-zinc-400 transition hover:bg-white/5 hover:text-white md:block">
                {t}
              </a>
            ))}
            <Link href="/entrar" className="px-3 py-2 text-zinc-300 transition hover:text-white">
              Entrar
            </Link>
            <Link href={LINK_CTA} className="nx-botao px-4 py-2 text-sm">
              Assinar
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="nx-piso" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-20 px-5 pb-28 pt-36 lg:grid-cols-[1.1fr_0.9fr] lg:pb-36 lg:pt-44">
            <div>
              <div className="nx-entra">
                <Selo>Nutrição personalizada com inteligência</Selo>
              </div>
              <h1 className={`mt-8 ${TITULO} text-[2.9rem] leading-[1.02] sm:text-6xl lg:text-[4.4rem]`} style={{ perspective: "800px" }}>
                <Palavras className="nx-texto-prata" texto="Sua dieta, feita sob medida." />
                <Palavras className="nx-texto-luz" texto="Com as contas certas." inicio={5} />
              </h1>
              <p className="nx-entra mt-8 max-w-xl text-lg leading-relaxed text-zinc-400" style={{ "--atraso": "700ms" } as React.CSSProperties}>
                A NutriX calcula suas metas a partir do seu corpo, objetivo e rotina e monta um cardápio de 7 dias, de segunda a domingo, com comida de
                verdade, do jeito que você gosta. Cada grama é conferida na tabela brasileira de alimentos e todo plano é revisado por um nutricionista.
              </p>
              <div className="nx-entra mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ "--atraso": "850ms" } as React.CSSProperties}>
                <Link href={LINK_CTA} className="nx-botao group whitespace-nowrap px-6 py-4 text-[15px] sm:px-8 sm:text-base">
                  Montar meu plano por R$ {PRECO}/mês
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                </Link>
                <a href="#como-funciona" className="nx-botao-vidro whitespace-nowrap px-7 py-4 font-medium">
                  Ver como funciona
                </a>
              </div>
              <ul className="nx-entra mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-500" style={{ "--atraso": "1000ms" } as React.CSSProperties}>
                {["Plano revisado por nutricionista", "Acompanhamento semanal", "Sem fidelidade", "Dados no Brasil, conforme a LGPD", "Base de alimentos TACO"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-nx-verde" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <MockupPlano />
          </div>
        </section>

        {/* Faixa que corre */}
        <div className="nx-faixa-mascara relative overflow-hidden border-y border-white/5 bg-white/[0.015] py-5" aria-hidden>
          <div className="nx-faixa gap-10 pr-10">
            {[...faixa, ...faixa].map((t, i) => (
              <span key={i} className="flex items-center gap-10 whitespace-nowrap text-sm uppercase tracking-[0.25em] text-zinc-500">
                {t}
                <span className="h-1 w-1 rounded-full bg-nx-verde/60" />
              </span>
            ))}
          </div>
        </div>

        {/* Números */}
        <section className="relative">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-12 px-5 py-20 lg:grid-cols-4">
            {numeros.map((n, i) => {
              const m = n.valor.match(/^(\d+)(.*)$/);
              return (
                <div key={n.rotulo} data-revelar style={atraso(i)} className="px-3 text-center lg:border-l lg:border-white/5 lg:first:border-l-0">
                  <dt className={`${TITULO} nx-texto-prata text-5xl sm:text-7xl`}>
                    <span data-contar={m?.[1]} data-sufixo={m?.[2]}>
                      {n.valor}
                    </span>
                  </dt>
                  <dd className="mt-3 text-sm text-zinc-500">{n.rotulo}</dd>
                </div>
              );
            })}
          </dl>
        </section>

        {/* Problema */}
        <section className="mx-auto max-w-6xl px-5 py-24 lg:py-36">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div data-revelar>
              <Selo>O problema</Selo>
              <h2 className={`mt-6 ${H2}`}>
                <span className="nx-texto-prata">Dieta pronta da internet</span> <span className="nx-texto-luz">não foi feita para você.</span>
              </h2>
            </div>
            <div className="space-y-6 text-lg leading-relaxed text-zinc-400">
              <p data-revelar style={atraso(1)}>
                Cardápio genérico ignora seu peso, sua rotina, seu horário de trabalho e, principalmente, o que você gosta de comer. Resultado: você
                segue por alguns dias e desiste.
              </p>
              <p data-revelar style={atraso(2)}>
                A NutriX parte de você. Calcula as suas necessidades, monta refeições com alimentos que você aceita e te dá duas opções equivalentes
                em cada uma, para você ter liberdade sem sair da meta.
              </p>
              <p data-revelar style={atraso(3)} className="text-2xl font-semibold text-white">
                Simples por fora, criteriosa por dentro.
              </p>
            </div>
          </div>
        </section>

        {/* Acompanhamento profissional */}
        <section className="px-5 pb-24 lg:pb-36">
          <div data-revelar className="nx-vidro relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] px-7 py-14 sm:px-14 lg:py-20">
            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.25),transparent)] blur-2xl" />
            <div className="relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <Selo>
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden /> Acompanhamento profissional
                </Selo>
                <h2 className={`mt-6 ${TITULO} text-4xl leading-[1.05] sm:text-5xl`}>
                  <span className="nx-texto-prata">Todo plano passa pelas mãos de</span> <span className="nx-texto-luz">um nutricionista.</span>
                </h2>
                <p className="mt-6 text-lg leading-relaxed text-zinc-400">
                  A tecnologia faz o trabalho pesado e um profissional revisa o resultado. Nenhum cardápio é liberado sem essa revisão, e cada ajuste da
                  sua dieta passa pelo mesmo cuidado.
                </p>
              </div>
              <ol className="relative grid gap-4">
                <span className="absolute bottom-8 left-[2.15rem] top-8 w-px bg-gradient-to-b from-nx-verde/60 via-nx-ciano/60 to-nx-violeta/60" aria-hidden />
                {[
                  { icone: Sparkles, t: "A inteligência artificial monta", d: "Combinações variadas com os alimentos que você gosta e aceita." },
                  { icone: Calculator, t: "O motor de cálculo confere", d: "Calorias, macros, equivalência das opções e restrições pela tabela TACO." },
                  { icone: BadgeCheck, t: "O nutricionista revisa e aprova", d: "Só depois disso o plano chega até você, e o mesmo vale para cada ajuste." },
                ].map(({ icone, t, d }, i) => (
                  <li
                    key={t}
                    data-revelar
                    style={atraso(i + 1)}
                    className={`nx-spot relative flex gap-4 rounded-3xl border p-5 sm:p-6 ${i === 2 ? "nx-borda border-white/10 bg-white/[0.06]" : "border-white/[0.07] bg-black/30"}`}
                  >
                    <Icone icone={icone} />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Etapa {i + 1}</p>
                      <p className="mt-1 font-semibold text-white">{t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-400">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="scroll-mt-24 relative">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <Cabecalho selo="Como funciona" titulo="Do questionário ao prato" destaque="em quatro passos." />
            <ol className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {passos.map(({ icone, titulo, texto }, i) => (
                <li key={titulo} data-revelar style={atraso(i)} className="nx-spot nx-sobe nx-vidro group relative rounded-3xl p-7">
                  <div className="flex items-center justify-between">
                    <Icone icone={icone} />
                    <span className={`${TITULO} text-6xl text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.14)]`}>0{i + 1}</span>
                  </div>
                  <h3 className="mt-7 text-xl font-semibold text-white">{titulo}</h3>
                  <p className="mt-3 leading-relaxed text-zinc-400">{texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Método */}
        <section id="metodo" className="scroll-mt-24 relative">
          <div className="nx-linha mx-auto max-w-6xl" />
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <Cabecalho
                  selo="O método NutriX"
                  titulo="Ciência da nutrição,"
                  destaque="aplicada aos seus números."
                  texto="Nada de chute. Cada meta do seu plano sai de equações reconhecidas e de regras de segurança, e cada alimento tem seus valores conferidos na Tabela Brasileira de Composição de Alimentos."
                />
                <div data-revelar className="nx-vidro-forte nx-scan mt-10 rounded-3xl p-6">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">Exemplo de metas calculadas</p>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    {[
                      ["1.850", "kcal/dia"],
                      ["140 g", "proteína"],
                      ["2,4 L", "água"],
                      ["195 g", "carboidratos"],
                      ["57 g", "gorduras"],
                      ["26 g", "fibras"],
                    ].map(([v, r]) => (
                      <div key={r} className="rounded-2xl border border-white/5 bg-white/[0.04] px-2 py-3">
                        <p className="text-lg font-semibold text-white">{v}</p>
                        <p className="text-xs text-zinc-500">{r}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[11px] text-zinc-600">Valores ilustrativos. Os seus são calculados a partir das suas respostas.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {metodo.map(({ icone, titulo, texto }, i) => (
                  <div key={titulo} data-revelar style={atraso(i % 2)} className="nx-spot nx-sobe nx-vidro rounded-3xl p-7">
                    <Icone icone={icone} />
                    <h3 className="mt-5 text-lg font-semibold text-white">{titulo}</h3>
                    <p className="mt-2 leading-relaxed text-zinc-400">{texto}</p>
                  </div>
                ))}
                <div data-revelar className="nx-borda nx-spot rounded-3xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-7 sm:col-span-2">
                  <div className="flex items-start gap-4">
                    <Icone icone={Database} />
                    <div>
                      <h3 className="text-lg font-semibold text-white">A IA escolhe, o código confere, o nutricionista aprova</h3>
                      <p className="mt-2 leading-relaxed text-zinc-400">
                        A inteligência artificial monta combinações saborosas e variadas. Depois, um motor de cálculo soma cada alimento pela tabela
                        TACO, confere as metas do dia, a equivalência das opções e as suas restrições. Por fim, um nutricionista revisa e aprova o plano
                        antes de ele chegar até você.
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
            <Cabecalho
              selo="Seu cardápio"
              titulo="Segunda a domingo,"
              destaque="comida de verdade."
              texto="Seu plano cobre os 7 dias da semana, com refeições brasileiras e ingredientes fáceis de achar. Cada refeição tem duas opções equivalentes, gramas, medidas caseiras, modo de preparo e foto."
            />
            <p className="text-sm text-zinc-600">Exemplo ilustrativo. O seu é montado com base nas suas respostas.</p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dias.map(({ dia, refeicoes, livre }, di) => (
              <div key={dia} data-revelar style={atraso(di % 4)} className="nx-spot nx-sobe nx-vidro rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <span className={`${TITULO} text-3xl text-white`}>{dia}</span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-zinc-500">4 refeições · 2 opções</span>
                </div>
                <ul className="mt-5 space-y-3">
                  {refeicoes.map((r, i) => (
                    <li key={r} className="flex gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 flex-none rounded-full ${livre === i ? "bg-amber-400 shadow-[0_0_10px_#fbbf24]" : "bg-nx-verde shadow-[0_0_10px_#2bd67b]"}`}
                      />
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.15em] text-zinc-600">{nomesRefeicao[i]}</p>
                        <p className={livre === i ? "font-medium text-amber-300" : "text-zinc-200"}>{r}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div data-revelar style={atraso(3)} className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-300/20 bg-gradient-to-br from-amber-400/[0.12] via-amber-400/[0.03] to-transparent p-6">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-3xl" />
              <div className="relative">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">Refeição livre</span>
                <p className="mt-3 text-lg font-bold text-white">Opcional e no dia que você escolher.</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  No questionário você marca se quer uma refeição livre por semana e em qual dia. A NutriX monta o plano contando com ela. Se não
                  quiser, os 7 dias vêm completos.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              { icone: Scale, t: "Gramas e medidas caseiras", d: "120 g de arroz = 4 colheres de sopa. Cru ou cozido sempre indicado." },
              { icone: ChefHat, t: "Modo de preparo", d: "Passo a passo simples, pensado para a rotina corrida." },
              { icone: RefreshCw, t: "Trocas inteligentes", d: "Faltou um ingrediente? Troque por um equivalente sem sair da meta." },
            ].map(({ icone, t, d }, i) => (
              <div key={t} data-revelar style={atraso(i)} className="nx-spot flex gap-4 rounded-3xl border border-white/[0.07] bg-black/40 p-6">
                <Icone icone={icone} />
                <div>
                  <p className="font-semibold text-white">{t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Regras */}
        <section className="relative">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <Cabecalho centro selo="Nossos compromissos" titulo="Regras que o seu plano" destaque="nunca quebra." />
            <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {regras.map(({ icone, titulo, texto }, i) => (
                <div key={titulo} data-revelar style={atraso(i % 3)} className="nx-spot nx-sobe nx-vidro rounded-3xl p-8">
                  <Icone icone={icone} />
                  <h3 className="mt-6 text-lg font-semibold text-white">{titulo}</h3>
                  <p className="mt-2 leading-relaxed text-zinc-400">{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Luna */}
        <section id="luna" className="scroll-mt-24 relative overflow-hidden">
          <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(139,124,246,0.22),transparent)] blur-2xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 py-24 lg:grid-cols-2 lg:py-32">
            <div>
              <Cabecalho
                selo="Assistente 24h"
                titulo="Conheça a Luna."
                destaque="Ela está com você em cada refeição."
                texto="Dúvida sobre quantidade, troca de ingrediente ou como preparar um prato? A Luna responde na hora, de dia ou de madrugada, sempre com base no seu plano."
              />
              <ul className="mt-8 space-y-4">
                {[
                  "Explica seu plano e suas metas em linguagem simples",
                  "Sugere substituições equivalentes na hora",
                  "Converte gramas em medidas caseiras",
                  "Nunca altera sua dieta sem você saber",
                  "Encaminha dúvidas clínicas para um profissional de saúde",
                ].map((t, i) => (
                  <li key={t} data-revelar style={atraso(i)} className="flex items-start gap-3 text-zinc-300">
                    <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-nx-verde/15 ring-1 ring-nx-verde/40">
                      <Check className="h-3 w-3 text-nx-verde" aria-hidden />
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
            <div data-revelar className="nx-vidro-forte nx-borda order-2 rounded-3xl p-7 lg:order-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-white">Suas pesagens</p>
                <span className="flex items-center gap-2 text-xs text-zinc-500">
                  <span className="h-0.5 w-5 rounded bg-gradient-to-r from-nx-verde to-nx-ciano" /> tendência
                </span>
              </div>
              <div className="mt-6">
                <GraficoTendencia />
              </div>
              <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.04] p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold text-white">
                  <span className="nx-ponto" /> Análise da NutriX
                </p>
                <p className="mt-1 text-zinc-400">A tendência das últimas semanas está dentro do esperado para o seu objetivo. Nenhum ajuste necessário agora.</p>
              </div>
              <p className="mt-3 text-center text-[11px] text-zinc-600">Gráfico ilustrativo</p>
            </div>
            <div className="order-1 lg:order-2">
              <Cabecalho
                selo="Acompanhamento contínuo"
                titulo="O peso oscila."
                destaque="O seu plano não entra em pânico."
                texto="Retenção de líquido, sal, sono e ciclo menstrual mexem na balança todos os dias. Por isso a NutriX olha a tendência de várias pesagens, considera como foi a sua adesão e só então decide se é hora de ajustar."
              />
              <ul className="mt-8 space-y-3 text-zinc-300">
                {[
                  "Mínimo de três pesagens em duas semanas antes de qualquer ajuste",
                  "Mudanças pequenas e graduais nas calorias",
                  "Se a adesão foi baixa, primeiro ajudamos você a seguir o plano",
                  "Histórico completo de peso, medidas e planos anteriores",
                ].map((t, i) => (
                  <li key={t} data-revelar style={atraso(i)} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 flex-none text-nx-verde" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Para quem é */}
        <section className="relative">
          <div className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
              <div>
                <Cabecalho
                  selo="Para quem é"
                  titulo="Um plano para"
                  destaque="cada objetivo."
                  texto="Escolha o seu objetivo no questionário. A NutriX ajusta calorias, proteínas e a distribuição das refeições para ele."
                />
                <p data-revelar className="mt-6 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm leading-relaxed text-amber-100/90">
                  A NutriX é indicada para adultos saudáveis. Gestantes, lactantes, menores de idade e pessoas com doenças como diabetes, doença renal ou
                  transtornos alimentares devem ter acompanhamento profissional.
                </p>
              </div>
              <div className="flex flex-wrap content-start gap-3">
                {objetivos.map((o, i) => (
                  <span
                    key={o}
                    data-revelar
                    style={atraso(i)}
                    className="nx-vidro rounded-full px-5 py-3 text-base text-zinc-200 transition hover:border-nx-verde/40 hover:text-white hover:shadow-[0_0_30px_-8px_rgba(43,214,123,0.6)]"
                  >
                    {o}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Comparativo */}
        <section className="mx-auto max-w-5xl px-5 py-24 lg:py-32">
          <Cabecalho centro selo="Comparativo" titulo="Por que a NutriX" destaque="é diferente." />
          <div data-revelar className="nx-vidro mt-14 overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-5 text-left font-medium text-zinc-500">Recurso</th>
                  <th className="relative p-5 text-center font-semibold text-white">
                    <span className="absolute inset-x-2 inset-y-0 rounded-t-2xl bg-gradient-to-b from-nx-verde/15 to-transparent" aria-hidden />
                    <span className="relative tracking-[0.25em]">NUTRIX</span>
                  </th>
                  <th className="p-5 text-center font-medium text-zinc-500">Dieta da internet</th>
                  <th className="p-5 text-center font-medium text-zinc-500">Planilha por conta própria</th>
                </tr>
              </thead>
              <tbody>
                {comparativo.map((l) => (
                  <tr key={l.item} className="border-b border-white/5 transition last:border-0 hover:bg-white/[0.02]">
                    <td className="p-5 text-zinc-300">{l.item}</td>
                    <td className="bg-white/[0.03] p-5">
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
        <section className="relative">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:py-24">
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { icone: ServerCog, t: "Servidores no Brasil", d: "Seus dados ficam armazenados em São Paulo." },
                { icone: Lock, t: "Só você acessa", d: "Regras de acesso no banco garantem que ninguém vê os dados de outra pessoa." },
                { icone: ShieldCheck, t: "Conforme a LGPD", d: "Consentimento claro, uso só para o seu plano e exclusão quando você pedir." },
              ].map(({ icone, t, d }, i) => (
                <div key={t} data-revelar style={atraso(i)} className="nx-spot nx-vidro flex gap-4 rounded-3xl p-7">
                  <Icone icone={icone} />
                  <div>
                    <p className="font-semibold text-white">{t}</p>
                    <p className="mt-1 leading-relaxed text-zinc-400">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Preço */}
        <section id="preco" className="scroll-mt-24 relative overflow-hidden">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(43,214,123,0.2),rgba(56,189,248,0.12),transparent)] blur-2xl" />
          <div className="relative mx-auto max-w-6xl px-5 py-24 lg:py-32">
            <Cabecalho centro selo="Assinatura" titulo="Tudo isso por menos de" destaque={`R$ ${PRECO_DIA} por dia.`} />
            <div data-revelar className="nx-borda mx-auto mt-14 max-w-lg rounded-[2rem]">
              <div className="nx-vidro-forte relative overflow-hidden rounded-[2rem] p-8 sm:p-10">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold">NutriX mensal</p>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-200">Plano completo</span>
                </div>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="text-lg text-zinc-500">R$</span>
                  <span className={`${TITULO} nx-texto-prata text-7xl sm:text-8xl`}>{PRECO}</span>
                  <span className="text-zinc-500">/mês</span>
                </p>
                <p className="mt-2 text-sm text-zinc-500">Cobrança automática no cartão. Cancele quando quiser.</p>
                <div className="nx-linha my-8" />
                <ul className="space-y-3.5">
                  {incluso.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-zinc-300">
                      <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-nx-verde/15 ring-1 ring-nx-verde/40">
                        <Check className="h-3 w-3 text-nx-verde" aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href={LINK_CTA} className="nx-botao mt-10 flex w-full px-8 py-4 text-lg">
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
          <Cabecalho centro selo="Dúvidas" titulo="Perguntas" destaque="frequentes." />
          <div className="mt-14 space-y-3">
            {perguntas.map(({ p, r }) => (
              <details key={p} data-revelar className="nx-vidro group rounded-2xl px-6 py-5 transition open:bg-white/[0.06] sm:px-8">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium text-white [&::-webkit-details-marker]:hidden">
                  {p}
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-white/15 text-zinc-400 transition duration-300 group-open:rotate-45 group-open:border-nx-verde/50 group-open:text-nx-verde">
                    +
                  </span>
                </summary>
                <p className="mt-4 leading-relaxed text-zinc-400">{r}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA final */}
        <section className="px-5 pb-24">
          <div data-revelar className="nx-borda relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem]">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-[#0b1320] to-nx-tinta px-8 py-20 text-center sm:px-16 sm:py-28">
              <div className="nx-piso" aria-hidden />
              <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.3),rgba(43,214,123,0.15),transparent)] blur-2xl" />
              <h2 className={`relative mx-auto max-w-3xl ${TITULO} text-4xl leading-[1.05] sm:text-6xl`}>
                <span className="nx-texto-prata">Comece hoje a comer do seu jeito,</span> <span className="nx-texto-luz">com método.</span>
              </h2>
              <p className="relative mx-auto mt-6 max-w-xl text-lg text-zinc-400">Responda o questionário em poucos minutos e receba seu plano de 7 dias.</p>
              <Link href={LINK_CTA} className="nx-botao relative mt-10 px-8 py-4 text-lg">
                Quero meu plano por R$ {PRECO}/mês <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/5 bg-black/40 text-zinc-500 backdrop-blur">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-nutrix-escuro.svg" alt="NutriX" className="h-7 w-auto" />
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
        <div className="border-t border-white/5">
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
