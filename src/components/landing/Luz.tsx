"use client";

import { useEffect, useRef } from "react";
import { corDestaque } from "./destaque";

/**
 * Fundo vivo da página de vendas: um grande arco de luz verde desenhado em WebGL.
 * Cada seção diz onde o arco deve estar com data-luz="x,y,raio,força" (unidades = altura da tela,
 * centro da tela = 0,0). Várias poses numa seção são separadas por ";" e espalhadas pela altura dela.
 * Sem WebGL, fica o degradê em CSS de .lp-luz.
 */

const VERTICE = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENTO = `
precision highp float;
uniform vec2 res; uniform float t; uniform vec4 pose; uniform vec2 mouse; uniform vec3 destaque;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*n(p); p = p*2.03+7.1; a *= .5; } return s; }
void main(){
  vec2 p = (gl_FragCoord.xy - .5*res) / res.y;
  float larg = min(1., res.x/res.y/1.35);
  float ax = abs(pose.x), cx = ax > pose.z*.5 ? sign(pose.x)*(pose.z + (ax - pose.z)*larg) : pose.x*larg;
  vec2 c = vec2(cx, pose.y) + mouse * vec2(.035, .025);
  float r = pose.z;
  vec2 q = p - c;
  float ang = atan(q.y, q.x);
  float onda = (fbm(q/max(length(q), .001)*1.7 + vec2(t*.05, 9.)) - .5) * .035;
  float d = length(q) - r + onda;
  // a luz caminha devagar ao longo da borda
  float foco = atan(-c.y + mouse.y*.35, -c.x + mouse.x*.35) + sin(t*.17)*.35;
  float ao = cos(ang - foco);
  float ilum = pow(clamp(ao*.5+.5, 0., 1.), 9.);
  float ponta = pow(clamp(ao*.5+.5, 0., 1.), 42.);
  float px = 1.6/res.y;
  float fio = smoothstep(px*2.2, 0., abs(d)) * ilum;
  float halo = exp(-abs(d)*40.)*.8*ilum + exp(-abs(d)*10.)*.42*ponta;
  float fumaca = fbm(q*2.6 + vec2(t*.03, -t*.02));
  float dentro = d < 0. ? exp(d*3.4) * (.35 + .75*fumaca) * ilum : 0.;
  float fora = d > 0. ? exp(-d*6.) * .2 * ilum : 0.;
  vec3 fundo = vec3(.008,.016,.012);
  vec3 musgo = vec3(.0,.62,.27), verde = vec3(.0,.96,.43), claro = vec3(.62,1.,.80);
  vec3 cor = fundo + (musgo*dentro*1.05 + musgo*fora + mix(verde, claro, ponta*.35)*halo + claro*fio*(.55+ponta)) * pose.w;
  // a ponta do arco esfria do verde para a cor de destaque, como metal quente
  float cauda = smoothstep(.12, .62, sin(ang - foco)) * pow(clamp(ao*.5+.5, 0., 1.), 3.5);
  cor *= 1. - .8*min(1., cauda*2.2)*exp(-abs(d)*9.); // tira o verde de baixo, senão a soma vira amarelo
  cor += (destaque*(exp(-abs(d)*42.)*.75 + exp(-abs(d)*11.)*.2) + mix(destaque, vec3(1.,.9,.78), .6)*smoothstep(px*2., 0., abs(d))*.8) * cauda * pose.w;
  // segundo arco, só um reflexo distante
  float d2 = length(p - vec2(-c.x*1.1 , -c.y*.8 - .2)) - r*1.18;
  cor += verde * (exp(-abs(d2)*70.)*.12 + (d2<0.? exp(d2*4.)*.035 : 0.)) * pose.w;
  cor += (h(gl_FragCoord.xy + fract(t)) - .5) * .014;
  gl_FragColor = vec4(cor, 1.);
}`;

type Ponto = { y: number; pose: number[] };

export default function Luz() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const compilar = (tipo: number, fonte: string) => {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAGMENTO));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = (nome: string) => gl.getUniformLocation(prog, nome);
    const uRes = u("res"), uT = u("t"), uPose = u("pose"), uMouse = u("mouse");
    gl.uniform3fv(u("destaque"), corDestaque(cv));

    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pontos: Ponto[] = [];
    let atual: number[] | null = null;
    const mouse = [0, 0], alvoMouse = [0, 0];
    let quadro = 0;

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (window.innerWidth < 700 ? 0.7 : 0.8);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      pontos = [];
      document.querySelectorAll<HTMLElement>("[data-luz]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const topo = r.top + window.scrollY;
        const poses = el.dataset.luz!.split(";").map((s) => s.split(",").map(Number));
        if (window.innerWidth < 900) {
          // no celular o texto ocupa a tela toda: a luz fica mais fraca atrás dele
          if (el.classList.contains("lp-palco")) poses[0][0] = 1.66;
          else if (!el.classList.contains("lp-final")) poses.forEach((p) => (p[3] *= 0.42));
        }
        // seções altas (cenas presas): do primeiro ao último instante em que a cena está presa
        const vh = window.innerHeight;
        poses.forEach((pose, i) => {
          const y = poses.length === 1 ? topo + r.height / 2 : topo + vh / 2 + ((r.height - vh) * i) / (poses.length - 1);
          pontos.push({ y, pose });
        });
      });
      pontos.sort((a, b) => a.y - b.y);
    };

    const alvo = () => {
      const y = window.scrollY + window.innerHeight / 2;
      if (!pontos.length) return [1.35, -0.3, 1.2, 1];
      if (y <= pontos[0].y) return pontos[0].pose;
      for (let i = 1; i < pontos.length; i++) {
        const a = pontos[i - 1], b = pontos[i];
        if (y <= b.y) {
          const k = (y - a.y) / Math.max(1, b.y - a.y);
          const e = k * k * (3 - 2 * k);
          return a.pose.map((v, j) => v + (b.pose[j] - v) * e);
        }
      }
      return pontos[pontos.length - 1].pose;
    };

    const desenhar = (ms: number) => {
      const a = alvo();
      atual = atual && !parado ? atual.map((v, i) => v + (a[i] - v) * 0.09) : [...a];
      mouse[0] += (alvoMouse[0] - mouse[0]) * 0.05;
      mouse[1] += (alvoMouse[1] - mouse[1]) * 0.05;
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uT, parado ? 4 : ms / 1000);
      gl.uniform4f(uPose, atual[0], atual[1], atual[2], atual[3]);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const laco = (ms: number) => {
      desenhar(ms);
      quadro = requestAnimationFrame(laco);
    };
    const aoRolar = () => desenhar(0);
    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      alvoMouse[0] = (e.clientX / window.innerWidth) * 2 - 1;
      alvoMouse[1] = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const visivel = () => {
      cancelAnimationFrame(quadro);
      if (!document.hidden && !parado) quadro = requestAnimationFrame(laco);
    };

    medir();
    cv.classList.add("pronta");
    const ro = new ResizeObserver(() => {
      medir();
      if (parado) desenhar(0);
    });
    ro.observe(document.body);
    ro.observe(cv);
    if (parado) {
      desenhar(0);
      window.addEventListener("scroll", aoRolar, { passive: true });
    } else {
      window.addEventListener("pointermove", aoMover, { passive: true });
      document.addEventListener("visibilitychange", visivel);
      visivel();
    }
    return () => {
      cancelAnimationFrame(quadro);
      ro.disconnect();
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("pointermove", aoMover);
      document.removeEventListener("visibilitychange", visivel);
    };
  }, []);

  return (
    <div className="lp-luz" aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
