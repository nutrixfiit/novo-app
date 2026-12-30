import Link from "next/link";
import "@/components/landing/landing.css";
import { ArrowRight, Check, Lock, Minus, Plus, X } from "lucide-react";
import { PAGAMENTO_ATIVO } from "@/lib/config";
import Efeitos from "@/components/cinema/Efeitos";
import Acende from "@/components/landing/Acende";
import Graos from "@/components/landing/Graos";
import Luz from "@/components/landing/Luz";
import Palco from "@/components/landing/Palco";
import Rejeitar from "@/components/landing/Rejeitar";
import Semana from "@/components/landing/Semana";

// Com a cobrança desligada (fase de testes), os botões levam direto ao cadastro.
const LINK_CTA = PAGAMENTO_ATIVO ? "/assinar" : "/entrar?modo=cadastrar";

const PRECO = "19,90";
const PRECO_DIA = "0,67";

const regras = [
  { t: "Contas conferidas", d: "A inteligência artificial escolhe as combinações. Calorias e macros são calculados por código, com a tabela brasileira TACO." },
  { t: "Opções equivalentes de verdade", d: "As duas opções de cada refeição têm calorias e macros muito próximos. Você escolhe sem sair da meta." },
  { t: "Whey só se você usa e gosta", d: "Suplemento não é obrigatório. Se você não usa, a proteína vem da comida." },
  { t: "Ajustes graduais", d: "Uma pesagem fora da curva não muda nada. A NutriX olha pelo menos duas semanas e faz mudanças pequenas." },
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
const comparativo: [string, Celula, Celula, Celula][] = [
  ["Plano revisado por nutricionista", true, false, false],
  ["Calculado para o seu corpo e objetivo", true, false, "parcial"],
  ["Respeita o que você não come", true, false, "parcial"],
  ["Valores conferidos pela tabela TACO", true, false, "parcial"],
  ["2 opções equivalentes por refeição", true, false, false],
  ["Medidas caseiras e modo de preparo", true, "parcial", false],
  ["Ajusta conforme a sua evolução", true, false, false],
  ["Tira dúvidas 24 horas", true, false, false],
];

const incluso = [
  "Plano de 7 dias, de segunda a domingo, revisado por nutricionista",
  "2 opções equivalentes em cada refeição",
  "Gramas, medidas caseiras, macros e modo de preparo",
  "Refeição livre semanal, se você quiser, no dia que escolher",
  "Trocas inteligentes sem sair da meta",
  "Luna, a assistente disponível 24 horas",
  "Check-in semanal com ajustes conforme sua evolução",
  "Histórico de peso, medidas e planos",
];

const perguntas = [
  {
    p: "Tem nutricionista acompanhando o meu plano?",
    r: "Sim. Todo plano montado pela NutriX é revisado por um nutricionista. Se ele encontrar algo a corrigir, o seu plano é atualizado. Para doenças, gestação ou uso de medicamentos, recomendamos também uma consulta individual.",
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

const conversa: [boolean, string][] = [
  [true, "Não tenho frango em casa hoje. O que coloco no almoço?"],
  [false, "Você pode usar 100 g de patinho moído ou 130 g de filé de tilápia. As duas trocas mantêm a proteína da refeição."],
  [true, "Patinho! E quanto é 100 g em medida caseira?"],
  [false, "Mais ou menos 3 colheres de sopa cheias, já cozido."],
];

const atraso = (i: number) => ({ "--atraso": `${i * 90}ms` }) as React.CSSProperties;

function Marca({ v }: { v: Celula }) {
  if (v === true) return <Check className="mx-auto h-5 w-5 text-nx-verde" aria-label="Sim" />;
  if (v === "parcial") return <Minus className="mx-auto h-5 w-5" aria-label="Em parte" />;
  return <X className="mx-auto h-5 w-5 opacity-40" aria-label="Não" />;
}

export default function Inicio() {
  return (
    <div className="lp">
      <Luz />
      <Efeitos />

      <header className="lp-topo">
        <Link href="/" aria-label="NutriX, página inicial">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-nutrix-escuro.svg" alt="NutriX" />
        </Link>
        <nav>
          <a href="#metodo" className="so-pc">Método</a>
          <a href="#cardapio" className="so-pc">Cardápio</a>
          <a href="#luna" className="so-pc">Luna</a>
          <a href="#preco" className="so-pc">Preço</a>
          <Link href="/entrar">Entrar</Link>
          <Link href={LINK_CTA} className="lp-botao">Assinar</Link>
        </nav>
      </header>

      <main>
        <Palco link={LINK_CTA} preco={PRECO} />
        <Graos />

        <section className="lp-bloco" data-luz="0,-1.62,1.18,.8">
          <Acende frases={["A inteligência artificial monta.", "O cálculo confere.", "Um nutricionista revisa."]} />
          <p className="lp-lead" data-revelar>
            A tecnologia faz o trabalho pesado e um profissional olha o resultado. Se houver algo a corrigir, o seu plano é atualizado.
          </p>
        </section>

        <section id="cardapio" className="lp-bloco lp-semana-bloco" data-luz="1.25,-.1,.95,.55">
          <h2 data-revelar>Segunda a domingo, comida de verdade.</h2>
          <Semana />
          <p className="lp-ilustrativo">Cardápio ilustrativo. O seu é montado com base nas suas respostas.</p>
        </section>

        <section className="lp-bloco" data-luz="-1.98,.1,1.1,.8">
          <div className="lp-duas">
            <div data-revelar>
              <h2>Você não come? Não aparece. Nunca.</h2>
              <p className="lp-lead">
                O alimento sai de todas as refeições, opções e substituições, e um equivalente entra no lugar. Alergias e intolerâncias são restrições
                obrigatórias.
              </p>
            </div>
            <Rejeitar />
          </div>
          <div className="lp-regras">
            {regras.map((r, i) => (
              <div key={r.t} data-revelar style={atraso(i)}>
                <h3>{r.t}</h3>
                <p>{r.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="luna" className="lp-bloco" data-luz="0,0,.72,.8">
          <div className="lp-duas">
            <div data-revelar>
              <h2>Fale com a Luna, a qualquer hora.</h2>
              <p className="lp-lead">
                Ela explica o seu plano, sugere trocas equivalentes e converte gramas em medidas caseiras. Nunca muda sua dieta sem você saber e
                encaminha dúvidas clínicas para um profissional.
              </p>
            </div>
            <div className="lp-conversa">
              {conversa.map(([eu, t], i) => (
                <p key={t} className={eu ? "eu" : "ela"} data-revelar style={{ "--atraso": `${i * 380}ms` } as React.CSSProperties}>
                  {t}
                </p>
              ))}
              <p className="lp-ilustrativo">Conversa ilustrativa</p>
            </div>
          </div>
        </section>

        <section className="lp-bloco" data-luz="1.8,.3,1.15,.6">
          <h2 data-revelar>Qual é o seu objetivo?</h2>
          <ul className="lp-objetivos">
            {objetivos.map((o, i) => (
              <li key={o} data-revelar style={atraso(i % 3)}>{o}</li>
            ))}
          </ul>
          <p className="lp-cuidado">
            A NutriX é indicada para adultos saudáveis. Gestantes, lactantes, menores de idade e pessoas com doenças como diabetes, doença renal ou
            transtornos alimentares devem ter acompanhamento profissional individual. A NutriX não faz diagnóstico nem promete resultados.
          </p>
        </section>

        <section className="lp-bloco" data-luz="-1.75,0,1,.5">
          <h2 data-revelar>Por que é diferente.</h2>
          <div className="lp-tabela" data-revelar>
            <table>
              <thead>
                <tr>
                  <th scope="col"><span className="sr-only">Recurso</span></th>
                  <th scope="col">NutriX</th>
                  <th scope="col">Dieta da internet</th>
                  <th scope="col">Planilha própria</th>
                </tr>
              </thead>
              <tbody>
                {comparativo.map(([item, ...v]) => (
                  <tr key={item}>
                    <td>{item}</td>
                    {v.map((c, i) => (
                      <td key={i}><Marca v={c} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="preco" className="lp-bloco" data-luz="0,-1.72,1.29,1">
          <div className="lp-preco">
            <div data-revelar>
              <h2>Menos de R$&nbsp;{PRECO_DIA} por dia.</h2>
              <p className="valor" aria-label={`R$ ${PRECO} por mês`}>
                <small>R$</small>19<sup>,90</sup>
              </p>
              <p className="lp-lead">Por mês, no cartão. Sem fidelidade: cancele quando quiser.</p>
              <Link href={LINK_CTA} className="lp-botao">
                Assinar a NutriX <ArrowRight aria-hidden />
              </Link>
              <p className="seguro"><Lock className="h-4 w-4" aria-hidden /> Pagamento processado pela Stripe</p>
            </div>
            <ul className="incluso">
              {incluso.map((t, i) => (
                <li key={t} data-revelar style={atraso(i)}><Check aria-hidden /> {t}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-bloco" data-luz="2.08,-.3,1.2,.5">
          <div className="lp-faq">
            <div data-revelar>
              <h2>Perguntas frequentes</h2>
              <p className="lp-lead" style={{ marginTop: 24 }}>
                Seus dados ficam em São Paulo, protegidos por regras de acesso e conforme a LGPD.
              </p>
            </div>
            <div>
              {perguntas.map(({ p, r }) => (
                <details key={p}>
                  <summary>{p} <Plus aria-hidden /></summary>
                  <p>{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final" data-luz="0,-1.55,1.25,1.15">
          <h2 data-revelar>Comece a comer do seu jeito.</h2>
          <p className="lp-lead" data-revelar>Responda o questionário em poucos minutos e receba seu plano de 7 dias.</p>
          <Link href={LINK_CTA} className="lp-botao">
            Montar meu plano <ArrowRight aria-hidden />
          </Link>
        </section>
      </main>

      <footer className="lp-rodape">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-nutrix-escuro.svg" alt="NutriX" />
          <nav>
            <a href="#metodo">Método</a>
            <a href="#cardapio">Cardápio</a>
            <a href="#luna">Luna</a>
            <a href="#preco">Preço</a>
            <Link href="/entrar">Entrar</Link>
            <Link href="/app">Área do assinante</Link>
          </nav>
        </div>
        <p>Todos os planos são revisados por nutricionista. Em caso de condição clínica, procure também atendimento individual.</p>
      </footer>
    </div>
  );
}
