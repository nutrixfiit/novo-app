import * as THREE from "three";

export const L = 1080;
export const A = 1920;
export const DURACAO = 8;
export const VOLTA = Math.PI * 2;

export interface Cena {
  /** Desenha o instante t (0 a DURACAO). O laço fecha: 0 e DURACAO são iguais. */
  desenhar(t: number): void;
  brilho: number;
  soltar(): void;
}

export const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Sorteio com semente: o mesmo cartão sai igual no preview e no vídeo. */
export function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export const RUIDO = /* glsl */ `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
const vec3 VERDE=vec3(.169,.839,.482),CIANO=vec3(.22,.741,.973),VIOLETA=vec3(.545,.486,.965),PRATA=vec3(.83,.843,.863);
`;

/** Fundo em tela cheia; "q" vai de -1 a 1. */
export function fundo(uniforms: Record<string, THREE.IUniform>, corpo: string) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: "varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader: `precision highp float;varying vec2 q;uniform float t;${RUIDO}${corpo}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}

export function soltarCena(cena: THREE.Scene) {
  cena.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const x of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) x.dispose();
  });
}
