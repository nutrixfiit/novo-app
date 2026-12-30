"use client";

import Link from "next/link";
import { ArrowRight, Check, Droplet, Dumbbell, Flame, Wheat, X } from "lucide-react";
import { useEffect, useRef } from "react";

/**
 * Abertura e "como funciona" numa cena só: o celular fica preso na tela, gira e troca de tela
 * conforme a pessoa rola a página. Estado 0 = abertura; 1 a 4 = os quatro passos.
 */

const PASSOS = [
  {
    titulo: "Você conta sua história",
    texto: "Objetivo, peso, rotina, horários, preferências, alergias e tudo o que você não come de jeito nenhum.",
  },
  {
    titulo: "A NutriX faz as contas",
    texto: "Gasto energético, meta de calorias, proteínas, carboidratos, gorduras, fibras e água. Calculados para o seu corpo, não para uma média.",
  },
  {
    titulo: "Seu cardápio aparece",
    texto: "7 dias de refeições, de segunda a domingo, cada uma com 2 opções equivalentes, em gramas e em medidas caseiras, com modo de preparo.",
  },
  {
    titulo: "O plano evolui com você",
    texto: "Registre peso, medidas e como foi a semana. A NutriX olha a tendência, não uma pesagem isolada, e ajusta aos poucos.",
  },
];

// x (vw), y (svh), escala, giro Y, giro X, giro Z
const POSES_PC = [
  [23, 2, 1, -24, 9, 5],
  [21, 0, 0.98, 20, 4, -2],
  [21, 0, 1.06, -4, 2, 0],
  [21, 0, 0.98, -20, 5, 2],
  [21, 0, 1.02, 14, 4, -2],
];
const POSES_CEL = [
  [0, 48, 1, -18, 14, 5],
  [0, -11, 0.86, 16, 4, -2],
  [0, -11, 0.88, -3, 2, 0],
  [0, -11, 0.86, -16, 4, 2],
  [0, -11, 0.87, 12, 4, -2],
];

function Celular() {
  return (
    <div className="lp-cel">
      <div className="lp-cel-tela">
        <div className="lp-cel-ilha" />

        {/* Painel: abertura e passo 3 */}
        <div className="lp-tela" data-tela="0 3">
          <p className="lp-cel-ola">Oi, Janaína!</p>
          <div className="lp-cel-dias">
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d, i) => (
              <span key={d} className={i === 1 ? "on" : ""}>
                {d}
                <b>{i + 4}</b>
              </span>
            ))}
          </div>
          <div className="lp-cel-anel">
            <div>
              <b>1.850</b>
              <span>meta</span>
            </div>
            <div className="lp-anel" style={{ "--v": 0.468 } as React.CSSProperties}>
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="55" />
                <circle cx="60" cy="60" r="55" pathLength={1} className="v" />
              </svg>
              <Flame />
              <strong>866</strong>
              <span>kcal hoje</span>
            </div>
            <div>
              <b>984</b>
              <span>restam</span>
            </div>
          </div>
          <div className="lp-cel-macros">
            {[
              [Wheat, "Carbo", 92, 195],
              [Droplet, "Gordura", 26, 57],
              [Dumbbell, "Proteína", 66, 140],
            ].map(([I, n, a, b]) => {
              const Ic = I as typeof Wheat;
              return (
                <div key={n as string}>
                  <Ic />
                  <span>{n as string}</span>
                  <i style={{ "--v": (a as number) / (b as number) } as React.CSSProperties} />
                  <small>
                    {a as number} / {b as number} g
                  </small>
                </div>
              );
            })}
          </div>
          <p className="lp-cel-sub">A seguir</p>
          <div className="lp-cel-prato">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/landing/frango.webp" alt="" width={90} height={90} />
            <div>
              <small>Almoço · 468 kcal</small>
              <b>Frango grelhado com legumes</b>
            </div>
          </div>
        </div>

        {/* Passo 1: questionário */}
        <div className="lp-tela" data-tela="1">
          <div className="lp-cel-prog"><i /></div>
          <p className="lp-cel-perg">Qual é o seu objetivo?</p>
          <div className="lp-cel-ops">
            {["Emagrecimento", "Ganho de massa muscular", "Manutenção do peso", "Reeducação alimentar"].map((o, i) => (
              <span key={o} className={i === 0 ? "on" : ""} style={{ "--i": i } as React.CSSProperties}>
                {o}
                <em>{i === 0 && <Check />}</em>
              </span>
            ))}
          </div>
          <p className="lp-cel-perg menor">O que você não come?</p>
          <div className="lp-cel-chips">
            {["Berinjela", "Fígado", "Coentro"].map((o, i) => (
              <span key={o} style={{ "--i": i + 4 } as React.CSSProperties}>
                {o} <X />
              </span>
            ))}
          </div>
          <span className="lp-cel-btn">Continuar</span>
        </div>

        {/* Passo 2: contas */}
        <div className="lp-tela" data-tela="2">
          <p className="lp-cel-sub topo">Suas metas diárias</p>
          <div className="lp-anel grande" style={{ "--v": 0.86 } as React.CSSProperties}>
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="55" />
              <circle cx="60" cy="60" r="55" pathLength={1} className="v" />
            </svg>
            <strong>1.850</strong>
            <span>kcal por dia</span>
          </div>
          <div className="lp-cel-contas">
            {[
              ["Proteínas", "140 g", 0.72],
              ["Carboidratos", "195 g", 0.9],
              ["Gorduras", "57 g", 0.46],
              ["Fibras", "26 g", 0.32],
              ["Água", "2,4 L", 0.62],
            ].map(([n, v, k], i) => (
              <div key={n as string} style={{ "--i": i, "--v": k } as React.CSSProperties}>
                <span>{n}</span>
                <b>{v}</b>
                <i />
              </div>
            ))}
          </div>
        </div>

        {/* Passo 4: evolução */}
        <div className="lp-tela" data-tela="4">
          <p className="lp-cel-sub topo">Sua evolução</p>
          <p className="lp-cel-peso">
            80,2 <small>kg</small>
          </p>
          <p className="lp-cel-nota">tendência das últimas 6 semanas</p>
          <svg className="lp-cel-graf" viewBox="0 0 260 170" preserveAspectRatio="none">
            {[20, 65, 110, 155].map((y) => (
              <line key={y} x1="0" x2="260" y1={y} y2={y} />
            ))}
            <path className="area" d="M4 34C40 40 52 58 88 66S150 92 178 108S228 128 256 136V170H4Z" />
            <path className="linha" pathLength={1} d="M4 34C40 40 52 58 88 66S150 92 178 108S228 128 256 136" />
            {[[4, 24], [30, 50], [56, 44], [82, 76], [108, 62], [134, 92], [160, 88], [186, 120], [212, 112], [238, 140], [256, 136]].map(([x, y], i) => (
              <circle key={x} cx={x} cy={y} r="3.2" style={{ "--i": i } as React.CSSProperties} />
            ))}
          </svg>
          <div className="lp-cel-aviso">
            <Check />
            <p>
              <b>Dentro do esperado</b>
              Nenhum ajuste necessário nesta semana.
            </p>
          </div>
        </div>
      </div>
      <div className="lp-cel-reflexo" />
    </div>
  );
}

export default function Palco({ link, preco }: { link: string; preco: string }) {
  const secao = useRef<HTMLElement>(null);
  const cel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = secao.current, fone = cel.current;
    if (!el || !fone) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let quadro = 0, estado = -1, dentro = true;
    let atual: number[] | null = null;
    const mouse = [0, 0];

    const passo = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total)) * PASSOS.length;
      const i = Math.min(PASSOS.length - 1, Math.floor(p));
      // cada pose segura um pouco antes de girar para a seguinte
      const k = Math.min(1, Math.max(0, (p - i - 0.25) / 0.6));
      const e = k * k * (3 - 2 * k);
      const poses = window.innerWidth < 900 ? POSES_CEL : POSES_PC;
      const alvo = parado ? poses[Math.round(p)] : poses[i].map((v, j) => v + (poses[i + 1][j] - v) * e);
      atual = atual && !parado ? atual.map((v, j) => v + (alvo[j] - v) * 0.14) : [...alvo];
      const [x, y, s, ry, rx, rz] = atual;
      fone.style.transform = `translate(-50%,-50%) translate(${x}vw,${y}svh) scale(${s}) rotateX(${rx - mouse[1] * 5}deg) rotateY(${ry + mouse[0] * 7}deg) rotateZ(${rz}deg)`;
      fone.style.setProperty("--brilho", `${50 + (ry + mouse[0] * 20) * 1.6}%`);
      const novo = Math.min(PASSOS.length, Math.floor(p + 0.5));
      if (novo !== estado) {
        estado = novo;
        el.dataset.estado = String(novo);
        el.querySelectorAll<HTMLElement>("[data-tela]").forEach((t) => t.classList.toggle("on", t.dataset.tela!.split(" ").includes(String(novo))));
        el.querySelectorAll<HTMLElement>("[data-passo]").forEach((t) => {
          const n = Number(t.dataset.passo);
          t.classList.toggle("on", n === novo);
          t.classList.toggle("foi", n < novo);
        });
      }
      if (dentro && !parado) quadro = requestAnimationFrame(passo);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadro);
      dentro = e.isIntersecting;
      if (dentro) quadro = requestAnimationFrame(passo);
    });
    io.observe(el);
    const mover = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      mouse[0] = (ev.clientX / window.innerWidth) * 2 - 1;
      mouse[1] = (ev.clientY / window.innerHeight) * 2 - 1;
    };
    if (parado) window.addEventListener("scroll", passo, { passive: true });
    else window.addEventListener("pointermove", mover, { passive: true });
    passo();
    return () => {
      cancelAnimationFrame(quadro);
      dentro = false;
      io.disconnect();
      window.removeEventListener("scroll", passo);
      window.removeEventListener("pointermove", mover);
    };
  }, []);

  return (
    <section
      ref={secao}
      className="lp-palco"
      data-estado="0"
      data-luz="1.28,-.3,1.16,1;-1.05,-.5,1.2,.8;.68,0,.6,.95;1.3,.45,1.2,.85;0,-1.5,1.28,.9"
    >
      <div id="como-funciona" className="lp-ancora" />
      <div className="lp-palco-fixo">
        <div className="lp-palco-textos">
          <div className="lp-fala abertura on" data-passo="0">
            <h1>
              {["Sua dieta,", "calculada", "grama a grama."].map((l, i) => (
                <span key={l} className="lp-linha-mask">
                  <span style={{ "--i": i } as React.CSSProperties}>{l} </span>
                </span>
              ))}
            </h1>
            <p className="lp-sobe" style={{ "--i": 5 } as React.CSSProperties}>
              A NutriX monta 7 dias de comida de verdade para o seu corpo, sua rotina e o seu gosto. Todo plano é revisado por nutricionista.
            </p>
            <div className="lp-acoes lp-sobe" style={{ "--i": 6 } as React.CSSProperties}>
              <Link href={link} className="lp-botao">
                Montar meu plano <ArrowRight aria-hidden />
              </Link>
              <a href="#preco" className="lp-botao vidro">
                R$ {preco} por mês
              </a>
            </div>
          </div>
          {PASSOS.map((p, i) => (
            <div key={p.titulo} className="lp-fala" data-passo={i + 1}>
              <h2>{p.titulo}</h2>
              <p>{p.texto}</p>
            </div>
          ))}
        </div>
        <div className="lp-perspectiva" aria-hidden>
          <div ref={cel} className="lp-cel-pose">
            <Celular />
          </div>
        </div>
        <div className="lp-trilho" aria-hidden>
          {PASSOS.map((p, i) => (
            <i key={p.titulo} data-passo={i + 1} />
          ))}
        </div>
        <p className="lp-ilustrativo">Telas ilustrativas</p>
      </div>
    </section>
  );
}
