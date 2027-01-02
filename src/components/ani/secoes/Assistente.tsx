"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useInView, useReducedMotion } from "framer-motion";
import type { Demo } from "../demo";
import { EVOLUCAO } from "../evolucao";
import { Movel } from "../Movel";

/**
 * Demonstração em forma de conversa. Com a Luna no ar (NEXT_PUBLIC_LUNA_ATIVA), ela é apresentada pelo nome.
 * Antes disso, a mesma conversa mostra só o que o painel já faz, sem prometer uma assistente que ainda não existe.
 */
export default function Assistente({ demo, luna }: { demo: Demo; luna: boolean }) {
  const { troca, refeicoes, metas } = demo;
  const almoco = refeicoes[1]!.opcoes[0];
  const num = (n: number) => n.toLocaleString("pt-BR");
  const variacao = (EVOLUCAO.pesos.at(-1)! - EVOLUCAO.pesos[0]!).toLocaleString("pt-BR");

  const assuntos = [
    {
      situacao: "Não gosta de determinado alimento?",
      acao: "Consulte alternativas",
      pergunta: "Não quero frango hoje. O que posso usar no almoço?",
      resposta: `Estas trocas mantêm a refeição em torno de ${troca.antes.kcal} kcal e ${troca.antes.proteinaG} g de proteína:`,
      cartao: (
        <ul className="lista">
          {troca.opcoes.map((x) => <li key={x.nome}><span>{x.nome}<small>{x.medida}</small></span><strong>{x.gramas} g</strong></li>)}
        </ul>
      ),
    },
    {
      situacao: "Tem dúvidas sobre uma refeição?",
      acao: luna ? "Pergunte à assistente" : "Veja o passo a passo",
      pergunta: "Como preparo o almoço de hoje?",
      resposta: `Leva cerca de ${almoco.minutos} minutos. Comece por aqui:`,
      cartao: <ol className="passos">{almoco.passos.slice(0, 3).map((p) => <li key={p}>{p}</li>)}</ol>,
    },
    {
      situacao: "Precisa entender seu planejamento?",
      acao: "Receba explicações",
      pergunta: `Por que a minha meta é ${num(metas.kcal)} kcal?`,
      resposta: `Seu corpo gasta cerca de ${num(metas.tmb)} kcal em repouso e ${num(metas.get)} kcal com a sua rotina. Para o objetivo de emagrecer, a meta fica ${Math.abs(metas.ajustePct)}% abaixo desse gasto, dentro dos limites de segurança.`,
      cartao: null,
    },
    {
      situacao: "Quer acompanhar sua evolução?",
      acao: "Consulte seu histórico",
      pergunta: "Como estou indo?",
      resposta: `Em 10 check-ins, a variação foi de ${variacao} kg. O último ajuste do plano foi na semana 7.`,
      cartao: (
        <div className="mini" aria-hidden>
          {EVOLUCAO.pesos.map((p, i) => <i key={i} style={{ height: `${24 + ((p - 71) / 3) * 76}%` }} />)}
        </div>
      ),
    },
    {
      situacao: "Precisa organizar melhor sua alimentação?",
      acao: "Prepare a semana",
      pergunta: "Como organizo as refeições da semana?",
      resposta: "O painel junta as quantidades dos 7 dias e separa em três partes:",
      cartao: (
        <ul className="lista">
          <li><span>Lista de compras<small>quantidades somadas da semana</small></span></li>
          <li><span>Marmita da semana<small>o que cozinhar de uma vez só</small></span></li>
          <li><span>Potes<small>o que vai para a geladeira e o que congela</small></span></li>
        </ul>
      ),
    },
  ];

  const [i, setI] = useState(0);
  const [fase, setFase] = useState(0); // 0 pergunta, 1 digitando, 2 resposta
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { amount: 0.4, once: true });
  const reduzido = useReducedMotion();
  useEffect(() => {
    if (!visto) return;
    if (reduzido) return setFase(2);
    setFase(0);
    const a = setTimeout(() => setFase(1), 550);
    const b = setTimeout(() => setFase(2), 1500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [i, visto, reduzido]);
  const x = assuntos[i]!;

  return (
    <section id="assistente" className="ani-assistente" data-cena="plano">
      <Movel>
        <div className="texto">
          <h2 data-titulo>Uma inteligência que acompanha sua jornada.</h2>
          <ul className="situacoes" data-sobe>
            {assuntos.map((a, k) => (
              <li key={a.situacao}>
                <button type="button" aria-pressed={k === i} onClick={() => setI(k)}>
                  {k === i && <m.span layoutId="assunto" className="fundo" />}
                  <span>{a.situacao}</span>
                  <strong>{a.acao}</strong>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="conversa" ref={ref} data-sobe>
          <div className="quem">
            <span className="orbe" aria-hidden />
            <p><strong>{luna ? "Luna" : "NutriX"}</strong><small>{luna ? "Assistente da NutriX" : "Demonstração do painel"}</small></p>
          </div>
          <div className="falas" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <m.p key={`p${i}`} className="eu" initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>{x.pergunta}</m.p>
              {fase === 1 && (
                <m.div key={`d${i}`} className="digitando" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}><i /><i /><i /></m.div>
              )}
              {fase === 2 && (
                <m.div key={`r${i}`} className="ela" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <p>{x.resposta}</p>
                  {x.cartao}
                </m.div>
              )}
            </AnimatePresence>
          </div>
          <p className="ilustrativo">Conversa ilustrativa. {luna ? "A Luna não altera sua dieta sozinha e encaminha questões clínicas a um profissional." : "Mostra informações e funções que já existem no painel do assinante."}</p>
        </div>
      </Movel>
    </section>
  );
}
