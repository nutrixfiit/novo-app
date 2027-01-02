"use client";

import { usePassos } from "../usePassos";

const TELAS = [
  { t: "Seu dia inteiro em uma tela", d: "Calorias, proteínas, carboidratos, gorduras e água, com as refeições do dia na ordem em que acontecem." },
  { t: "Cada refeição, grama por grama", d: "Quantidades em gramas e em medidas caseiras, duas opções equivalentes, informações nutricionais e modo de preparo." },
  { t: "Não tem em casa? Troque.", d: "Escolha outro alimento e as quantidades da refeição são recalculadas na hora para manter a sua meta." },
  { t: "Seu progresso, registrado", d: "Peso, medidas e fotos privadas no check-in semanal, com gráfico e histórico do que mudou no plano." },
];

export default function Experiencia() {
  const { secao, passo, ir } = usePassos(4);
  return (
    <section id="experiencia" ref={secao} className="ani-experiencia" data-cena="experiencia">
      <div className="preso">
        <div className="texto">
          <h2>Conheça sua experiência NutriX</h2>
          <ol>
            {TELAS.map((x, i) => (
              <li key={x.t} data-ativa={passo === i || undefined}>
                <button type="button" onClick={() => ir(i)} aria-current={passo === i ? "step" : undefined}>{x.t}</button>
                <div><p>{x.d}</p></div>
              </li>
            ))}
          </ol>
          <p className="ilustrativo">Telas de demonstração com dados ilustrativos.</p>
        </div>
        {/* Sem 3D (aparelho antigo ou economia de dados), a tela aparece como imagem. */}
        <div className="sem-3d" aria-hidden>
          {TELAS.map((x, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.t} src={`/landing/tela-${i + 1}.webp`} alt="" loading="lazy" decoding="async" data-ativa={passo === i || undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}
