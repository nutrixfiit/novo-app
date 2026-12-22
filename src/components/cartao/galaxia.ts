import * as THREE from "three";
import { A, DURACAO, L, VOLTA, fundo, sorteio, soltarCena, suave, type Cena } from "./base";

/** Partículas em espiral que se juntam e formam o número de dias. */
export function cenaGalaxia(gl: THREE.WebGLRenderer, numero: string, fonte: string, quantidade = 110_000): Cena {
  const c = document.createElement("canvas");
  c.width = 1000;
  c.height = 700;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.textAlign = "center";
  x.textBaseline = "alphabetic";
  x.fillStyle = "#fff";
  x.font = `800 680px ${fonte}`;
  const px = Math.min(680, (680 * 880) / x.measureText(numero).width);
  x.font = `800 ${px}px ${fonte}`;
  const medida = x.measureText(numero);
  x.fillText(numero, 500, 350 + (medida.actualBoundingBoxAscent - medida.actualBoundingBoxDescent) / 2);
  const im = x.getImageData(0, 0, 1000, 700).data;
  const cheio = (i: number, j: number) => im[(j * 1000 + i) * 4 + 3]! > 128;
  const dentro: number[] = [];
  const borda: number[] = [];
  for (let j = 2; j < 698; j++)
    for (let i = 2; i < 998; i++)
      if (cheio(i, j)) {
        dentro.push(i, j);
        if (!cheio(i - 2, j) || !cheio(i + 2, j) || !cheio(i, j - 2) || !cheio(i, j + 2)) borda.push(i, j);
      }

  const r = sorteio(7);
  const de = new Float32Array(quantidade * 3);
  const para = new Float32Array(quantidade * 3);
  const k = new Float32Array(quantidade * 4);
  for (let i = 0; i < quantidade; i++) {
    const naBorda = r() < 0.42;
    const pts = naBorda ? borda : dentro;
    const s = Math.floor((r() * pts.length) / 2) * 2;
    const poeira = r() < 0.1;
    para[i * 3] = ((pts[s]! + r() - 500) / 1000) * 3.95 + (poeira ? (r() - 0.5) * 1.6 : 0);
    para[i * 3 + 1] = (-(pts[s + 1]! + r() - 350) / 1000) * 3.95 + (poeira ? (r() - 0.5) * 1.6 : 0);
    para[i * 3 + 2] = (r() - 0.5) * (poeira ? 2.5 : 0.62);
    const braco = Math.floor(r() * 6);
    const raio = 0.2 + 2.45 * Math.pow(r(), 0.75);
    const an = (braco * VOLTA) / 6 + raio * 1.25 + (r() + r() + r() - 1.5) * (0.36 + 0.1 * raio);
    de[i * 3] = raio * Math.cos(an);
    de[i * 3 + 1] = (r() + r() - 1) * 0.56 * Math.exp(-raio * 0.4);
    de[i * 3 + 2] = raio * Math.sin(an);
    k.set([r(), r(), naBorda ? 1 : 0, raio], i * 4);
  }

  const u = { t: { value: 0 }, m: { value: 0 }, dens: { value: 1 } };
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, L / A, 0.1, 100);
  cam.position.set(0, 0, 11.2);
  cena.add(
    fundo({ t: u.t }, `void main(){vec2 u=vec2(q.x*.5625,q.y);vec2 m=.2*vec2(cos(t),sin(t));float n=fbm(u*2.+m+fbm(u*3.-m)*1.5);vec3 k=vec3(.012,.015,.028);
   k+=VERDE*.13*n*exp(-2.6*length(u-vec2(-.35,.35)))+CIANO*.13*n*exp(-2.6*length(u-vec2(.4,.0)))+VIOLETA*.13*n*exp(-2.4*length(u-vec2(.1,-.5)));gl_FragColor=vec4(k,1.);}`),
  );
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(de, 3));
  g.setAttribute("b", new THREE.BufferAttribute(para, 3));
  g.setAttribute("k", new THREE.BufferAttribute(k, 4));
  const p = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 b;attribute vec4 k;uniform float t,m,dens;varying vec3 c;varying float al;
      void main(){float d=clamp(m*1.6-k.x*.6,0.,1.);d=d*d*(3.-2.*d);
       mat2 ro=mat2(cos(t),sin(t),-sin(t),cos(t));vec3 A=position;A.xz=ro*A.xz;A.yz=mat2(cos(.95),sin(.95),-sin(.95),cos(.95))*A.yz;
       vec3 B=b+.025*vec3(sin(t*2.+k.x*40.),cos(t*2.+k.y*40.),sin(t+k.x*20.));float y=.34*sin(t);B.xz=mat2(cos(y),sin(y),-sin(y),cos(y))*B.xz;
       float meio=d*(1.-d)*4.;vec3 p=mix(A,B,d);p+=meio*.9*vec3(sin(p.y*2.3+k.x*6.),cos(p.x*2.1+k.y*6.),sin(p.x+p.y+k.x*9.))*(.3+k.y);p.y+=.62;
       vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=max(1.,(k.y>.985?6.5:mix(2.4,4.2,k.x))*11./-v.z*dens);
       vec3 G=vec3(.169,.839,.482),C=vec3(.22,.741,.973),V=vec3(.545,.486,.965),W=vec3(.86,.88,.90);
       vec3 cb=mix(mix(G,C,clamp(b.x/4.2+.5+.12*b.y,0.,1.)),W,k.z*.55);
       vec3 ca=mix(mix(W,mix(G,C,k.x),smoothstep(.2,1.3,k.w)),V,smoothstep(1.6,2.6,k.w)*.75);
       c=mix(ca,cb,d);al=mix(.95,mix(.42,1.,k.z),d)*(.75+.25*sin(t*3.+k.x*60.));}`,
      fragmentShader: "precision highp float;varying vec3 c;varying float al;void main(){gl_FragColor=vec4(c,al*smoothstep(.5,.1,length(gl_PointCoord-.5)));}",
    }),
  );
  p.frustumCulled = false;
  cena.add(p);
  return {
    brilho: 1,
    desenhar(s) {
      u.t.value = (s / DURACAO) * VOLTA;
      u.m.value = suave(1.2, 3.2, s) * (1 - suave(7, 8, s));
      u.dens.value = gl.domElement.width / L;
      gl.render(cena, cam);
    },
    soltar: () => soltarCena(cena),
  };
}
