"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export type EstadoLuna = "parada" | "ouvindo" | "pensando" | "falando";

const VERTICE = "attribute vec2 a;varying vec2 u;void main(){u=a*1.25;gl_Position=vec4(a,0.,1.);}";

// Esfera de vidro líquido: contorno que respira, dobras de luz por dentro e brilho na borda.
const FRAGMENTO = `
precision highp float;
varying vec2 u;
uniform float t, n, px;
void main(){
  float a = atan(u.y, u.x);
  float r = 1. + (.01 + .03*n) * (sin(a*2. + t*.9) + .6*sin(a*3. - t*1.3) + .35*sin(a*5. + t*2.1));
  vec2 p = u * vec2(.98, 1.05) / r;
  float d = length(p);
  float borda = smoothstep(1., 1. - 2.5*px, d);
  if (borda <= 0.) { gl_FragColor = vec4(0.); return; }
  float z = sqrt(max(0., 1. - d*d));
  vec3 N = vec3(p, z);

  // Campo de dobras (seda) em 3D, deformado por ele mesmo
  vec3 q = N * 1.25;
  q += .55 * sin(q.yzx * 1.7 + t * vec3(.31, .27, .22));
  q += (.32 + .25*n) * sin(q.zxy * 2.3 - t * vec3(.24, .36, .29) + 1.7);
  float f = sin(q.x * 1.6 + q.y * 2.1 - q.z + t * .25);
  float dobra = pow(1. - abs(f), 5.);
  float m = .5 + .5 * sin(q.y * 2. - q.x * 1.3 + 1.2);

  vec3 fundo = vec3(.0, .07, .05);
  vec3 petroleo = vec3(.0, .42, .20);
  vec3 verde = vec3(.0, 2.1, .42); // vira #00F56E depois do ajuste de tom
  vec3 menta = vec3(.55, 2.2, 1.0);
  vec3 acento = vec3(2.2, .42, .05); // laranja metálico #FF6B1A, só como reflexo (par do --luna-acento em luna.css)

  float luz = clamp(dot(N, normalize(vec3(.45, .65, .62))), 0., 1.);
  vec3 c = mix(fundo, petroleo, smoothstep(.0, .6, m));
  c = mix(c, verde, smoothstep(.15, .95, luz) * (.45 + .55*m));
  c += menta * dobra * (.12 + .55*luz) * (.8 + .7*n);
  c += menta * pow(luz, 7.) * .5;

  float fres = pow(1. - z, 2.6);
  float baixo = smoothstep(.1, -.75, N.y + N.x*-.45);
  c = mix(c, c*.35, baixo * fres);
  c += mix(verde, acento, baixo) * fres * (.6 + .6*n + .7*baixo);
  // Filete de metal polido na borda de baixo
  c += acento * baixo * pow(max(0., 1. - abs(z - .42)*4.5), 3.) * .7;

  // Reflexos de vidro
  float e1 = pow(clamp(dot(N, normalize(vec3(-.42, .62, .66))), 0., 1.), 60.);
  float e2 = pow(clamp(dot(N, normalize(vec3(.5, .5, .7))), 0., 1.), 220.);
  c += vec3(.85, 1., .95) * (e1*.35 + e2*.85);
  c *= .82 + .18*z + .35*n;
  c = 1. - exp(-c * 1.35);
  gl_FragColor = vec4(c * borda, borda);
}`;

// Velocidade do movimento e energia mínima de cada estado
const RITMO: Record<EstadoLuna, [number, number]> = { parada: [0.8, 0.08], ouvindo: [1.3, 0.3], pensando: [3, 0.25], falando: [1.8, 0.4] };

/**
 * A Luna: esfera animada em WebGL. `nivel` (0 a 1) dá os pulsos da fala.
 * Sem WebGL aparece uma versão em CSS; com "reduzir movimento" ela fica parada.
 */
export default function Esfera({ estado = "parada", nivel, resolucao = 560, className = "" }: { estado?: EstadoLuna; nivel?: RefObject<number>; resolucao?: number; className?: string }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const [reserva, setReserva] = useState(false);

  useEffect(() => {
    const cv = tela.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return setReserva(true);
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
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setReserva(true);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
    const [ut, un, upx] = ["t", "n", "px"].map((x) => gl.getUniformLocation(prog, x));
    gl.uniform1f(upx!, 2.5 / resolucao);

    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tempo = 4;
    let energia = 0.08;
    let antes = performance.now();
    let quadro = 0;
    let visivel = true;
    const desenhar = (agora: number) => {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      const [vel, base] = RITMO[estadoRef.current];
      energia += (Math.min(1, base + (nivel?.current ?? 0) * 0.6) - energia) * Math.min(1, dt * 7);
      tempo += dt * vel;
      gl.uniform1f(ut!, tempo);
      gl.uniform1f(un!, energia);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!parado && visivel) quadro = requestAnimationFrame(desenhar);
    };
    const obs = new IntersectionObserver(([e]) => {
      const agora = !!e?.isIntersecting;
      if (agora && !visivel && !parado) {
        antes = performance.now();
        quadro = requestAnimationFrame(desenhar);
      }
      visivel = agora;
    });
    obs.observe(cv);
    const perdeu = () => setReserva(true);
    cv.addEventListener("webglcontextlost", perdeu);
    quadro = requestAnimationFrame(desenhar);
    return () => {
      cancelAnimationFrame(quadro);
      obs.disconnect();
      cv.removeEventListener("webglcontextlost", perdeu);
    };
  }, [nivel, resolucao]);

  return (
    <span className={`luna-esfera ${className}`} data-estado={estado} aria-hidden>
      {reserva ? <span className="luna-reserva" /> : <canvas ref={tela} width={resolucao} height={resolucao} />}
    </span>
  );
}
