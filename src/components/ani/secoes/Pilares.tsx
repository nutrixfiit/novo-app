import Marca from "../Marca";

const IA = [
  "Personalização do plano alimentar",
  "Organização nutricional dos 7 dias",
  "Sugestões de substituição equivalentes",
  "Explicação de cada refeição, com modo de preparo",
  "Apoio na rotina: horários, lista de compras e marmita da semana",
  "Leitura do seu progresso semana a semana",
];

const PROFISSIONAL = [
  "Seu plano é revisado por nutricionista",
  "A revisão acontece depois da entrega: se algo precisar mudar, o plano é corrigido",
  "Atenção às suas restrições e necessidades individuais",
  "Um olhar humano sobre o que a tecnologia montou",
];

export default function Pilares() {
  return (
    <section id="acompanhamento" className="ani-pilares" data-cena="pilares">
      <div className="preso">
      <h2><span>Tecnologia inteligente.</span> <span>Orientação profissional.</span> <span>Evolução contínua.</span></h2>
      <div className="grade">
        <div className="lado">
          <h3>Inteligência artificial</h3>
          <ul>{IA.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div className="centro" aria-hidden><Marca /></div>
        <div className="lado prof">
          <h3>Acompanhamento profissional</h3>
          <ul>{PROFISSIONAL.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </div>
      <p className="nota">
        A inteligência artificial apoia, não substitui, nutricionistas e outros profissionais habilitados. A NutriX não faz diagnóstico nem promete resultados. Gestantes, lactantes e pessoas com doenças ou uso contínuo de medicamentos precisam de atendimento individual.
      </p>
      </div>
    </section>
  );
}
