"use client";

import { useEffect, useRef, useState } from "react";
import { corDestaque } from "./destaque";

/**
 * Milhares de grãos que se juntam para formar os números da dieta.
 * Cada grão é um ponto com mola até o seu destino; o mouse ou o dedo espalha os grãos.
 */

const NUMEROS = [
  { v: "1.850", u: "kcal por dia", t: "Taxa metabólica pela equação de Mifflin-St Jeor, vezes o seu nível de atividade, com déficit ou superávit moderado e um piso de segurança." },
  { v: "140 g", u: "de proteína", t: "Em gramas por quilo do seu peso. A gordura fica na faixa saudável e o carboidrato completa a energia do dia." },
  { v: "2,4 L", u: "de água", t: "Hidratação pelo seu peso, com acréscimo para quem tem uma rotina mais ativa. As fibras acompanham as suas calorias." },
];

const V = `attribute vec3 a; uniform vec2 res; uniform float px; varying float b;
void main(){ gl_Position = vec4(a.xy/res*2.-1., 0., 1.); gl_Position.y *= -1.; gl_PointSize = px*(.7+a.z*1.1); b = a.z; }`;
const F = `precision mediump float; varying float b; uniform vec3 destaque;
void main(){ float d = length(gl_PointCoord-.5); float o = smoothstep(.5,.1,d); vec3 c = mix(vec3(.0,.96,.43), vec3(.72,1.,.86), b*b); if (fract(b*37.) > .84) c = destaque*1.15; gl_FragColor = vec4(c*o*(.62+.38*b), o*(.62+.38*b)); }`;

export default function Graos() {
  const secao = useRef<HTMLElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [ativo, setAtivo] = useState(0);

  useEffect(() => {
    const el = secao.current, cv = tela.current;
    if (!el || !cv) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = parado ? null : cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });

    let atual = -1;
    const passoDaRolagem = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(0.999, Math.max(0, -r.top / (r.height - window.innerHeight)));
      return Math.floor(p * NUMEROS.length);
    };
    if (!gl) {
      // sem WebGL ou com movimento reduzido: o número aparece como texto normal
      el.classList.add("simples");
      const f = () => setAtivo(passoDaRolagem());
      window.addEventListener("scroll", f, { passive: true });
      return () => window.removeEventListener("scroll", f);
    }

    const N = window.innerWidth < 700 ? 5000 : 11000;
    const pos = new Float32Array(N * 3), vel = new Float32Array(N * 2), alvo = new Float32Array(N * 2), forca = new Float32Array(N);
    let L = 1, A = 1, dpr = 1, quadro = 0, montado = false;
    const dedo = { x: -9999, y: -9999 };

    const sh = (tipo: number, s: string) => {
      const o = gl.createShader(tipo)!;
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, V));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, F));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW);
    const la = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(la);
    gl.vertexAttribPointer(la, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const uRes = gl.getUniformLocation(prog, "res"), uPx = gl.getUniformLocation(prog, "px");
    gl.uniform3fv(gl.getUniformLocation(prog, "destaque"), corDestaque(cv));

    const formar = (texto: string) => {
      const c = document.createElement("canvas");
      c.width = Math.round(L);
      c.height = Math.round(A);
      const x = c.getContext("2d", { willReadFrequently: true })!;
      let corpo = Math.min(A * 0.62, L * 0.5);
      const fonte = (n: number) => `700 ${n}px Inter, system-ui, sans-serif`;
      x.font = fonte(corpo);
      corpo *= Math.min(1, (L * 0.88) / x.measureText(texto).width);
      x.font = fonte(corpo);
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      x.fillText(texto, L / 2, A / 2 + corpo * 0.36);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      const dentro: number[] = [];
      for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 128) dentro.push(i, j);
      const q = dentro.length / 2;
      if (!q) return;
      for (let i = 0; i < N; i++) {
        // uma parte pequena dos grãos fica solta em volta
        if (i % 14 === 0) {
          alvo[i * 2] = Math.random() * L;
          alvo[i * 2 + 1] = Math.random() * A;
        } else {
          const k = Math.floor(Math.random() * q) * 2;
          alvo[i * 2] = dentro[k] + Math.random() * 2;
          alvo[i * 2 + 1] = dentro[k + 1] + Math.random() * 2;
        }
        if (montado) {
          vel[i * 2] += (Math.random() - 0.5) * 26;
          vel[i * 2 + 1] += (Math.random() - 0.7) * 22;
        }
      }
    };

    const medir = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      L = cv.clientWidth;
      A = cv.clientHeight;
      cv.width = L * dpr;
      cv.height = A * dpr;
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uRes, L, A);
      gl.uniform1f(uPx, (L < 700 ? 1.9 : 2.3) * dpr);
      formar(NUMEROS[Math.max(0, atual)].v);
    };
    for (let i = 0; i < N; i++) {
      pos[i * 3] = Math.random() * window.innerWidth;
      pos[i * 3 + 1] = Math.random() * window.innerHeight;
      pos[i * 3 + 2] = Math.pow(Math.random(), 1.6);
      forca[i] = 0.018 + Math.random() * 0.03;
    }

    const laco = (ms: number) => {
      const p = passoDaRolagem();
      if (p !== atual) {
        atual = p;
        setAtivo(p);
        formar(NUMEROS[p].v);
        montado = true;
      }
      const raio = L < 700 ? 60 : 110;
      for (let i = 0; i < N; i++) {
        const a = i * 3, b = i * 2;
        const x = pos[a], y = pos[a + 1];
        let vx = vel[b] + (alvo[b] - x) * forca[i], vy = vel[b + 1] + (alvo[b + 1] - y) * forca[i];
        const dx = x - dedo.x, dy = y - dedo.y, d2 = dx * dx + dy * dy;
        if (d2 < raio * raio) {
          const d = Math.sqrt(d2) + 0.01, f = (1 - d / raio) * 3.4;
          vx += (dx / d) * f;
          vy += (dy / d) * f;
        }
        vel[b] = vx = vx * 0.84 + Math.sin(ms * 0.001 + i) * 0.035;
        vel[b + 1] = vy = vy * 0.84 + Math.cos(ms * 0.0012 + i * 1.7) * 0.035;
        pos[a] = x + vx;
        pos[a + 1] = y + vy;
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, N);
      quadro = requestAnimationFrame(laco);
    };

    const ro = new ResizeObserver(medir);
    ro.observe(cv);
    document.fonts?.load("700 100px Inter").then(medir, () => {});
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(quadro);
      if (e.isIntersecting) quadro = requestAnimationFrame(laco);
    });
    io.observe(el);
    const mover = (ev: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      dedo.x = ev.clientX - r.left;
      dedo.y = ev.clientY - r.top;
    };
    const sair = () => {
      dedo.x = dedo.y = -9999;
    };
    el.addEventListener("pointermove", mover, { passive: true });
    el.addEventListener("pointerleave", sair);
    return () => {
      cancelAnimationFrame(quadro);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", sair);
    };
  }, []);

  return (
    <section ref={secao} id="metodo" className="lp-graos" data-luz="0,-1.82,1.3,.7;0,-1.79,1.3,.95">
      <div className="lp-graos-fixo">
        <h2>Nenhum número é chute.</h2>
        <div className="lp-graos-tela">
          <canvas ref={tela} aria-hidden />
          <p className="lp-graos-texto" aria-hidden>
            {NUMEROS[ativo].v}
          </p>
        </div>
        <div className="lp-graos-legendas">
          {NUMEROS.map((n, i) => (
            <div key={n.v} className={i === ativo ? "on" : ""}>
              <h3>
                <span className="sr-only">{n.v} </span>
                {n.u}
              </h3>
              <p>{n.t}</p>
            </div>
          ))}
        </div>
        <p className="lp-ilustrativo">Exemplo ilustrativo. Os seus números saem das suas respostas.</p>
      </div>
    </section>
  );
}
