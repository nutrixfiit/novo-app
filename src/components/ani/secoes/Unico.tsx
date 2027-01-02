const ANTES = ["Dietas genéricas", "Alimentação desorganizada", "Falta de planejamento", "Dificuldade de manter consistência"];
const DEPOIS = ["Alimentação personalizada", "Organização", "Clareza sobre o que comer", "Acompanhamento da evolução"];

export default function Unico() {
  return (
    <section id="unico" className="ani-unico" data-cena="unico" data-virada>
      <div className="preso">
        <header>
          <h2 data-titulo>Seu corpo é único. Sua alimentação também deveria ser.</h2>
          <p className="ani-lead" data-sobe>
            Esqueça dietas genéricas, cardápios aleatórios e estratégias que não consideram sua realidade. A NutriX utiliza suas informações, preferências e objetivos para construir uma experiência nutricional personalizada.
          </p>
        </header>
        <div className="lados">
          <div className="antes">
            <h3>Antes</h3>
            <ul>{ANTES.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="depois">
            <h3>Depois</h3>
            <ul>{DEPOIS.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}
