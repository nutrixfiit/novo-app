"use client";

import { useEffect, useRef, useState } from "react";

const DIAS = [
  { d: "Seg", nome: "Segunda", foto: "frango", prato: "Frango grelhado com legumes", p: 42, c: 48, g: 12, outras: ["Iogurte natural com aveia e banana", "Pão integral com ovos mexidos", "Omelete de legumes e batata-doce"] },
  { d: "Ter", nome: "Terça", foto: "macarrao", prato: "Macarrão com carne e legumes", p: 38, c: 62, g: 14, outras: ["Tapioca com queijo branco", "Fruta com pasta de amendoim", "Peixe assado com purê de mandioquinha"] },
  { d: "Qua", nome: "Quarta", foto: "carne", prato: "Carne grelhada em tiras com salada", p: 41, c: 44, g: 15, outras: ["Cuscuz com ovo", "Vitamina de frutas", "Sopa de legumes com frango desfiado"] },
  { d: "Qui", nome: "Quinta", foto: "cubos", prato: "Frango em cubos com tomate e manjericão", p: 43, c: 46, g: 13, outras: ["Pão francês com requeijão light", "Iogurte com granola", "Wrap integral de atum"] },
  { d: "Sex", nome: "Sexta", foto: "salmao", prato: "Salmão grelhado com legumes", p: 39, c: 45, g: 16, outras: ["Crepioca com queijo", "Mix de frutas", "Frango xadrez com arroz integral"] },
  { d: "Sáb", nome: "Sábado", foto: "bowl", prato: "Bowl de frango, ovo, milho e folhas", p: 36, c: 52, g: 14, livre: true, outras: ["Panqueca de banana e aveia", "Torrada com cottage", "Refeição livre, se você quiser"] },
  { d: "Dom", nome: "Domingo", foto: "grao", prato: "Salada completa com grão-de-bico", p: 22, c: 58, g: 19, outras: ["Pão integral com queijo branco e fruta", "Iogurte com morango", "Caldo de legumes com frango"] },
];
const REFEICOES = ["Café da manhã", "Lanche", "Jantar"];

/** Os 7 dias: um disco de pratos que gira até o dia escolhido. Gira sozinho até a pessoa tocar. */
export default function Semana() {
  const [giro, setGiro] = useState(0); // passos acumulados, para girar sempre pelo lado mais curto
  const [auto, setAuto] = useState(true);
  const [visivel, setVisivel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const i = ((giro % 7) + 7) % 7;
  const dia = DIAS[i];
  const kcal = dia.p * 4 + dia.c * 4 + dia.g * 9;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !visivel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setGiro((g) => g + 1), 3800);
    return () => clearInterval(t);
  }, [auto, visivel]);

  const ir = (n: number) => {
    setAuto(false);
    setGiro((g) => {
      let dif = n - (((g % 7) + 7) % 7);
      if (dif > 3) dif -= 7;
      if (dif < -3) dif += 7;
      return g + dif;
    });
  };

  return (
    <div ref={ref} className="lp-semana">
      <div className="lp-semana-dias" role="group" aria-label="Dia da semana">
        {DIAS.map((d, n) => (
          <button key={d.d} type="button" aria-pressed={n === i} aria-label={d.nome} onClick={() => ir(n)}>
            {d.d}
          </button>
        ))}
      </div>
      <div className="lp-disco-caixa" aria-hidden>
        <div className="lp-disco" style={{ "--giro": `${(-giro * 360) / 7}deg` } as React.CSSProperties}>
          {DIAS.map((d, n) => (
            <div key={d.d} className={`lp-prato ${n === i ? "on" : ""}`} style={{ "--a": `${(n * 360) / 7}deg` } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/landing/${d.foto}.webp`} alt="" width={720} height={720} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
      <div className="lp-semana-info" key={i}>
        <div className="principal">
          <small>Almoço de {dia.nome.toLowerCase()}</small>
          <h3>{dia.prato}</h3>
          <p>
            <b>{kcal} kcal</b>
            <span>{dia.p} g proteína</span>
            <span>{dia.c} g carbo</span>
            <span>{dia.g} g gordura</span>
          </p>
        </div>
        <ul>
          {dia.outras.map((r, n) => (
            <li key={r} style={{ "--i": n } as React.CSSProperties} className={dia.livre && n === 2 ? "livre" : ""}>
              <small>{REFEICOES[n]}</small>
              {r}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
