"use client";

import type { Demo } from "../demo";
import { usePassos } from "../usePassos";

const TEMAS = ["Objetivos", "Peso e altura", "Idade", "Rotina", "Preferências alimentares", "Restrições", "Alimentos que você não gosta", "Hábitos alimentares", "Nível de atividade", "Saúde e suplementos"];
const num = (n: number) => n.toLocaleString("pt-BR");

export default function Jornada({ demo }: { demo: Demo }) {
  const { secao, passo, ir } = usePassos(4);
  const { metas, refeicoes } = demo;
  const maior = metas.get;

  const etapas = [
    {
      titulo: "Conheça você",
      texto: "Tudo começa por um questionário. Suas respostas definem as contas e, principalmente, o que entra e o que nunca entra no seu prato.",
      painel: <ul className="temas">{TEMAS.map((t) => <li key={t}>{t}</li>)}</ul>,
    },
    {
      titulo: "Inteligência personalizada",
      texto: "A inteligência artificial processa as informações e auxilia na construção da sua estratégia: ela escolhe as combinações de alimentos. As contas são feitas e conferidas por código, com a tabela brasileira TACO.",
      painel: (
        <dl className="contas">
          {[["Energia em repouso", metas.tmb], ["Com a sua rotina", metas.get], ["Meta para o objetivo", metas.kcal]].map(([t, v]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd><i style={{ width: `${((v as number) / maior) * 100}%` }} /><span>{num(v as number)} kcal</span></dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      titulo: "Seu plano alimentar",
      texto: "Sete dias, de segunda a domingo, com refeições, quantidades, alternativas e orientações de preparo. Se quiser, uma refeição livre por semana, no dia que você escolher.",
      painel: (
        <ul className="dia">
          {refeicoes.map((r) => (
            <li key={r.id}><span>{r.hora}</span><strong>{r.nome}</strong><span>{num(r.opcoes[0].total.kcal)} kcal</span></li>
          ))}
        </ul>
      ),
    },
    {
      titulo: "Acompanhe sua evolução",
      texto: "Uma vez por semana você registra peso, medidas e quanto conseguiu seguir. A NutriX olha a tendência, não uma pesagem isolada, e ajusta as quantidades aos poucos quando precisa.",
      painel: (
        <ol className="ritmo">
          <li>Check-in da semana</li>
          <li>Leitura da tendência</li>
          <li>Ajuste gradual, se precisar</li>
        </ol>
      ),
    },
  ];

  return (
    <section id="como-funciona" ref={secao} className="ani-jornada" data-cena="jornada" aria-label="Como a NutriX funciona">
      <div className="preso">
        <h2 className="sr-only">Como a NutriX funciona</h2>
        <div className="etapas">
          {etapas.map((e, i) => (
            <article key={e.titulo} data-ativa={passo === i || undefined}>
              <span className="numero" aria-hidden>0{i + 1}</span>
              <h3>{e.titulo}</h3>
              <p className="ani-lead">{e.texto}</p>
              <div className="ani-painel">{e.painel}</div>
            </article>
          ))}
        </div>
        <nav className="trilho" aria-label="Etapas">
          {etapas.map((e, i) => (
            <button key={e.titulo} type="button" onClick={() => ir(i)} aria-current={passo === i ? "step" : undefined} data-feita={i <= passo || undefined}>
              <i aria-hidden /><span>{e.titulo}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
