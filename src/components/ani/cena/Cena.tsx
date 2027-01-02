"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Roteiro, type Amostra } from "./estado";
import { formaDoCorpo, gerarFormas } from "./formas";
import Telefone from "./Telefone";

export type Qualidade = "alta" | "media" | "baixa";

const VERDE = new THREE.Color("#8dff2e");
const PRATA = new THREE.Color("#c9d1cd");

/**
 * Curva de tons: igual à "neutral" da Khronos, mas sem o recuo nos pretos (que esmagava o grafite do fundo).
 * Acima do limite a cor clareia em direção ao branco em vez de virar amarelo.
 */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  `vec3 CustomToneMapping( vec3 color ) {
    color *= toneMappingExposure;
    const float ini = 0.72;
    float pico = max(color.r, max(color.g, color.b));
    if (pico < ini) return color;
    float d = 1. - ini;
    float novo = 1. - d * d / (pico + d - ini);
    color *= novo / pico;
    float g = 1. - 1. / (0.12 * (pico - novo) + 1.);
    return mix(color, vec3(novo), g);
  }`,
);

/** Material com uniforms próprios: o R3F copia os valores passados por JSX, e aqui eles mudam a cada quadro. */
export function useSombreador<U extends Record<string, THREE.IUniform>>(criar: () => THREE.ShaderMaterialParameters & { uniforms: U }) {
  const mat = useMemo(() => new THREE.ShaderMaterial(criar()) as THREE.ShaderMaterial & { uniforms: U }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

/** Valores do quadro atual, compartilhados pelos objetos sem passar pelo React. */
export interface Quadro3D {
  a: Amostra | null;
  tempo: number;
  raio: number;
  centro: THREE.Vector3;
  mouse: THREE.Vector2;
}

/* ------------------------------------------------------------------ */
/* Luz de estúdio: o que os metais refletem                            */
/* ------------------------------------------------------------------ */

function Estudio() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const sala = new THREE.Scene();
    sala.background = new THREE.Color("#040505");
    const painel = (cor: string, forca: number, w: number, h: number, p: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), side: THREE.DoubleSide }));
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      sala.add(m);
    };
    painel("#ffffff", 8, 6, 2, [0, 5, 1.5]);
    painel("#eef4f0", 5, 2, 6, [-5, 0.5, 2]);
    painel("#eef4f0", 3.4, 1.4, 5, [5, 0.5, 3]);
    painel("#8dff2e", 3, 2, 0.8, [3.2, -3.6, -1.5]);
    painel("#8dff2e", 1.6, 1, 3, [-4, -2, -3]);
    painel("#dfe6e2", 0.9, 9, 2.4, [0, -1.5, 6]);
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(sala, 0.02);
    scene.environment = rt.texture;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      sala.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    };
  }, [gl, scene]);
  return null;
}

/* ------------------------------------------------------------------ */
/* Fundo                                                               */
/* ------------------------------------------------------------------ */

const F_FUNDO = `
          varying vec2 v; uniform vec2 uC; uniform float uLuz, uProp, uT;
          float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
          void main(){
            vec2 p = (v-uC)*vec2(uProp,1.);
            float d = length(p);
            vec3 tinta = vec3(.0024,.0030,.0030), grafite = vec3(.0062,.0074,.0070);
            vec3 c = mix(grafite, tinta, smoothstep(.1,1.7,d));
            float respira = .92+.08*sin(uT*.5);
            c += (vec3(.0035,.0046,.0040)*exp(-d*d*1.1) + vec3(.005,.020,.002)*exp(-d*d*5.))*uLuz*respira;
            c += vec3(.014,.016,.015)*exp(-pow(length((v-vec2(uC.x*.6,1.35))*vec2(uProp*.5,1.)),2.)*3.)*.45;
            // chão: reflexo suave abaixo do objeto
            float chao = smoothstep(-.02,-.5,p.y+.55)*exp(-abs(p.x)*1.5);
            c += vec3(.003,.006,.002)*chao*uLuz;
            c += (h(gl_FragCoord.xy+fract(uT))-.5)*.0016;
            gl_FragColor = vec4(max(c,0.),1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`;

function Fundo({ q }: { q: React.RefObject<Quadro3D> }) {
  const mat = useSombreador(() => ({
    depthTest: false,
    depthWrite: false,
    uniforms: { uC: { value: new THREE.Vector2() }, uLuz: { value: 0.5 }, uProp: { value: 1 }, uT: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: F_FUNDO,
  }));
  useFrame(({ size, camera }) => {
    const { a, centro, tempo } = q.current;
    if (!a) return;
    const p = centro.clone().project(camera);
    mat.uniforms.uC.value.set(p.x, p.y);
    mat.uniforms.uLuz.value = a.v.luz;
    mat.uniforms.uProp.value = size.width / size.height;
    mat.uniforms.uT.value = tempo;
  });
  return (
    <mesh frustumCulled={false} renderOrder={-10} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Partículas                                                          */
/* ------------------------------------------------------------------ */

const V_PONTOS = `
  attribute vec4 aDe, aPara; attribute vec3 aAcaso;
  uniform float uM, uT, uTam, uVida;
  varying float vTom, vLuz;
  vec3 onda(vec3 p, float t){ return vec3(sin(p.y*3.1+t)+cos(p.z*2.3-t*.7), sin(p.z*2.7+t*.9)+cos(p.x*3.3+t*.6), sin(p.x*2.9-t*.8)+cos(p.y*2.1+t)); }
  void main(){
    float atraso = aAcaso.x*.45;
    float m = smoothstep(atraso, atraso+.55, uM);
    vec3 p = mix(aDe.xyz, aPara.xyz, m);
    float meio = sin(m*3.14159);
    float ang = meio*(aAcaso.y-.5)*1.6; float c=cos(ang), s=sin(ang);
    p.xz = mat2(c,-s,s,c)*p.xz;
    p += onda(p*1.3+aAcaso*.12, uT*.6)*(.008*uVida + meio*.14);
    vTom = mix(aDe.w, aPara.w, m);
    vec4 mv = modelViewMatrix*vec4(p,1.);
    gl_Position = projectionMatrix*mv;
    float fundo = smoothstep(1.3,-1.1,(modelMatrix*vec4(p,1.)).z);
    vLuz = mix(1.15,.28,fundo)*(.45+.75*aAcaso.z)*(1.+meio*.6);
    gl_PointSize = uTam*(.55+aAcaso.z*.9)*(1.+vTom*.25)*(10./-mv.z);
  }`;
const F_PONTOS = `
  uniform vec3 uVerde, uPrata; uniform float uA; varying float vTom, vLuz;
  void main(){
    float d = length(gl_PointCoord-.5);
    float o = smoothstep(.5,.12,d);
    vec3 c = mix(uPrata*.62, uVerde, clamp(vTom,0.,1.));
    gl_FragColor = vec4(c*vLuz*(1.+vTom*.5), o*uA);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function Particulas({ q, n }: { q: React.RefObject<Quadro3D>; n: number }) {
  const ref = useRef<THREE.Points>(null);
  const formas = useMemo(() => gerarFormas(n), [n]);
  const atual = useRef({ de: "", para: "" });
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const acaso = new Float32Array(n * 3);
    for (let i = 0; i < acaso.length; i++) acaso[i] = Math.random();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("aAcaso", new THREE.BufferAttribute(acaso, 3));
    g.setAttribute("aDe", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    g.setAttribute("aPara", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    return g;
  }, [n]);
  const mat = useSombreador(() => ({
    uniforms: { uM: { value: 0 }, uT: { value: 0 }, uTam: { value: 3 }, uVida: { value: 1 }, uA: { value: 1 }, uVerde: { value: VERDE }, uPrata: { value: PRATA } },
    vertexShader: V_PONTOS,
    fragmentShader: F_PONTOS,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  const uniforms = mat.uniforms;

  useEffect(() => {
    let vivo = true;
    fetch("/landing/corpo.bin")
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        if (!vivo) return;
        formas.corpo = formaDoCorpo(b, n);
        atual.current = { de: "", para: "" };
      })
      .catch(() => {}); // sem o arquivo, a etapa 1 mostra a esfera
    return () => {
      vivo = false;
    };
  }, [formas, n]);

  useFrame(({ size, gl }) => {
    const { a, tempo, raio, centro, mouse } = q.current;
    const o = ref.current;
    if (!a || !o) return;
    o.visible = a.v.pontos > 0.01;
    if (!o.visible) return;
    if (atual.current.de !== a.de || atual.current.para !== a.para) {
      atual.current = { de: a.de, para: a.para };
      for (const [nome, forma] of [["aDe", a.de], ["aPara", a.para]] as const) {
        const at = geo.getAttribute(nome) as THREE.BufferAttribute;
        (at.array as Float32Array).set(formas[forma]);
        at.needsUpdate = true;
      }
    }
    uniforms.uM.value = a.mistura;
    uniforms.uT.value = tempo;
    uniforms.uA.value = a.v.pontos;
    uniforms.uTam.value = Math.max(1.5, size.height * 0.0031 * (0.55 + a.v.esc * 0.75)) * gl.getPixelRatio();
    o.position.copy(centro);
    o.scale.setScalar(raio);
    // Esferas giram; figuras que precisam ser lidas (corpo, semana, curva, prato) só balançam.
    const gira = (f: string) => (f === "nucleo" || f === "halo" ? 1 : f === "rede" ? 0.8 : 0);
    const k = gira(a.de) * (1 - a.mistura) + gira(a.para) * a.mistura;
    o.rotation.y = k * ((tempo * 0.16) % (Math.PI * 2)) + (1 - k) * Math.sin(tempo * 0.35) * 0.16 + mouse.x * 0.14;
    o.rotation.x = -mouse.y * 0.08 + k * 0.12;
  });

  return (
    <points ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={5} />
  );
}

/* ------------------------------------------------------------------ */
/* Vidro e anéis                                                       */
/* ------------------------------------------------------------------ */

const F_VIDRO = `
  varying vec3 vN, vV; uniform float uA, uT;
  float caixa(vec3 d, vec3 c, vec2 t, float m){
    vec3 w = normalize(c), u = normalize(cross(vec3(0.,1.,.01),w)), v = cross(w,u);
    float k = dot(d,w); if(k<=0.) return 0.;
    vec2 p = vec2(dot(d,u),dot(d,v))/k; vec2 b = smoothstep(t+m,t-m,abs(p)); return b.x*b.y;
  }
  void main(){
    vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v,n);
    float f = pow(1.-max(dot(n,v),0.),3.);
    vec3 c = vec3(0.);
    c += vec3(1.)*caixa(r, vec3(-.55,.9,.55), vec2(.34,.13), .03)*.85;
    c += vec3(.9,1.,.94)*caixa(r, vec3(-.9,-.1,.5), vec2(.05,.55), .03)*.35;
    c += vec3(.5,1.,.16)*caixa(r, vec3(.8,-.75,.25), vec2(.5,.10), .09)*.8;
    c += mix(vec3(.55,.62,.58), vec3(.42,1.,.13), smoothstep(-.1,-.9,n.y-n.x*.5))*f*.75;
    // leitura: faixa de luz que sobe pela casca
    float y = fract(uT*.09)*2.6-1.3;
    c += vec3(.4,1.,.1)*smoothstep(.05,0.,abs(n.y-y))*(.10+.5*f);
    gl_FragColor = vec4(c*uA,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function perfil(raio: number, esp: number, alt: number) {
  const b = Math.min(esp, alt) * 0.3, e = 0.0008;
  const pts: [number, number][] = [
    [raio - esp / 2, -alt / 2 + b], [raio - esp / 2, -alt / 2 + b + e], [raio - esp / 2, alt / 2 - b - e], [raio - esp / 2, alt / 2 - b],
    [raio - esp / 2 + b, alt / 2], [raio - esp / 2 + b + e, alt / 2], [raio + esp / 2 - b - e, alt / 2], [raio + esp / 2 - b, alt / 2],
    [raio + esp / 2, alt / 2 - b], [raio + esp / 2, alt / 2 - b - e], [raio + esp / 2, -alt / 2 + b + e], [raio + esp / 2, -alt / 2 + b],
    [raio + esp / 2 - b, -alt / 2], [raio + esp / 2 - b - e, -alt / 2], [raio - esp / 2 + b + e, -alt / 2], [raio - esp / 2 + b, -alt / 2], [raio - esp / 2, -alt / 2 + b],
  ];
  return pts.map(([x, y]) => new THREE.Vector2(x, y));
}

/** Arco aceso sobre o anel: o comprimento é a fração de calorias de cada macronutriente. */
function arco(raio: number, alt: number, fracao: number) {
  return new THREE.CylinderGeometry(raio, raio, alt, 96, 1, true, 0, Math.PI * 2 * fracao);
}

const ANEIS = [
  { r: 1.04, esp: 0.035, alt: 0.11, fracao: 0.3, eixo: [0.25, 0, 0.32], vel: 0.22, marcas: 0 },
  { r: 1.24, esp: 0.03, alt: 0.055, fracao: 0.45, eixo: [-0.42, 0, -0.2], vel: -0.15, marcas: 120 },
  { r: 1.42, esp: 0.05, alt: 0.035, fracao: 0.25, eixo: [0.12, 0, -0.5], vel: 0.1, marcas: 0 },
] as const;

function Nucleo({ q, leve }: { q: React.RefObject<Quadro3D>; leve: boolean }) {
  const grupo = useRef<THREE.Group>(null);
  const aneis = useRef<(THREE.Group | null)[]>([]);
  const vidro = useRef<THREE.Mesh>(null);
  const marcas = useRef<THREE.InstancedMesh>(null);
  const seg = leve ? 96 : 180;
  const geos = useMemo(() => ANEIS.map((a) => ({ corpo: new THREE.LatheGeometry(perfil(a.r, a.esp, a.alt), seg), luz: arco(a.r + a.esp / 2 + 0.002, a.alt * 0.28, a.fracao) })), [seg]);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c4cbc8", metalness: 1, roughness: 0.2, envMapIntensity: 1.25, transparent: true }), []);
  const aceso = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#8dff2e").multiplyScalar(1.5), transparent: true, side: THREE.DoubleSide }), []);
  const matVidro = useSombreador(() => ({
    uniforms: { uA: { value: 1 }, uT: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: "varying vec3 vN, vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition-w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
    fragmentShader: F_VIDRO,
  }));
  const uVidro = matVidro.uniforms;

  useEffect(() => {
    const m = marcas.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const a = ANEIS[1];
    for (let i = 0; i < a.marcas; i++) {
      const g = (i / a.marcas) * Math.PI * 2;
      o.position.set(Math.sin(g) * (a.r - 0.055), 0, Math.cos(g) * (a.r - 0.055));
      o.rotation.y = g;
      o.scale.set(1, 1, i % 10 === 0 ? 2.1 : 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const { a, tempo, raio, centro, mouse } = q.current;
    const g = grupo.current;
    if (!a || !g) return;
    const k = a.v.aneis;
    g.visible = k > 0.01 || a.v.vidro > 0.01;
    if (!g.visible) return;
    g.position.copy(centro);
    g.position.y += Math.sin(tempo * 0.6) * 0.03 * raio;
    g.scale.setScalar(raio);
    g.rotation.set(-mouse.y * 0.12, mouse.x * 0.2, 0);
    metal.opacity = Math.min(1, k * 1.6);
    aceso.opacity = metal.opacity;
    const abre = 1 - k;
    ANEIS.forEach((cfg, i) => {
      const o = aneis.current[i];
      if (!o) return;
      o.visible = k > 0.01;
      o.rotation.set(cfg.eixo[0] + Math.sin(tempo * 0.25 + i * 2) * 0.12 + abre * (i - 1) * 1.1, 0, cfg.eixo[2] + Math.cos(tempo * 0.2 + i) * 0.1 + abre * 0.7);
      o.children[0]!.rotation.y = tempo * cfg.vel + i * 2.2 + abre * 2.4;
      o.scale.setScalar(1 + abre * abre * (1.6 + i * 0.8));
    });
    if (vidro.current) vidro.current.visible = a.v.vidro > 0.01;
    uVidro.uA.value = a.v.vidro;
    uVidro.uT.value = tempo;
  });

  return (
    <group ref={grupo}>
      {ANEIS.map((cfg, i) => (
        <group key={cfg.r} ref={(o) => void (aneis.current[i] = o)}>
          <group>
            <mesh geometry={geos[i]!.corpo} material={metal} />
            <mesh geometry={geos[i]!.luz} material={aceso} renderOrder={2} />
            {cfg.marcas > 0 && (
              <instancedMesh ref={marcas} args={[undefined, undefined, cfg.marcas]} material={metal}>
                <boxGeometry args={[0.005, 0.006, 0.026]} />
              </instancedMesh>
            )}
          </group>
        </group>
      ))}
      <mesh ref={vidro} renderOrder={8} material={matVidro}>
        <sphereGeometry args={[0.9, leve ? 48 : 72, leve ? 32 : 48]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Anel de leitura (etapa 1) e elos (IA + profissional)                */
/* ------------------------------------------------------------------ */

function Leitura({ q }: { q: React.RefObject<Quadro3D> }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const { a, tempo, raio, centro } = q.current;
    if (!a || !ref.current || !mat.current) return;
    ref.current.visible = a.v.leitura > 0.01;
    ref.current.position.set(centro.x, centro.y + Math.sin(tempo * 0.7) * 0.9 * raio, centro.z);
    ref.current.scale.setScalar(raio * (0.6 + 0.4 * a.v.leitura));
    mat.current.opacity = a.v.leitura;
  });
  return (
    <mesh ref={ref} rotation-x={Math.PI / 2 - 0.12} renderOrder={6}>
      <torusGeometry args={[0.98, 0.005, 8, 128]} />
      <meshBasicMaterial ref={mat} color={new THREE.Color("#a6ff3f").multiplyScalar(1.6)} transparent />
    </mesh>
  );
}

function Elos({ q }: { q: React.RefObject<Quadro3D> }) {
  const g = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.LatheGeometry(perfil(0.84, 0.05, 0.1), 160), []);
  const fio = useMemo(() => new THREE.CylinderGeometry(0.868, 0.868, 0.026, 160, 1, true), []);
  const prata = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dfe5e2", metalness: 1, roughness: 0.16, envMapIntensity: 1.35, transparent: true }), []);
  const escuro = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4b5350", metalness: 1, roughness: 0.28, envMapIntensity: 1.2, transparent: true }), []);
  const luz = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#8dff2e").multiplyScalar(1.35), transparent: true }), []);
  useFrame(() => {
    const { a, tempo, raio, centro, mouse } = q.current;
    const o = g.current;
    if (!a || !o) return;
    const k = a.v.elos;
    o.visible = k > 0.01;
    if (!o.visible) return;
    o.position.copy(centro);
    o.scale.setScalar(raio);
    o.rotation.set(-mouse.y * 0.08, mouse.x * 0.14 + Math.sin(tempo * 0.35) * 0.12, 0);
    const [e, d] = o.children as [THREE.Object3D, THREE.Object3D];
    e.position.x = -0.62 - (1 - k) * 2.2;
    d.position.x = 0.62 + (1 - k) * 2.2;
    e.rotation.set(Math.PI / 2 + 0.34, 0, 0.3 + (1 - k) * 1.5);
    d.rotation.set(Math.PI / 2 - 0.34, 0, -0.3 - (1 - k) * 1.5);
    for (const m of [prata, escuro, luz]) m.opacity = Math.min(1, k * 1.5);
  });
  return (
    <group ref={g}>
      <group>
        <mesh geometry={geo} material={escuro} />
        <mesh geometry={fio} material={luz} />
      </group>
      <group>
        <mesh geometry={geo} material={prata} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Direção                                                             */
/* ------------------------------------------------------------------ */

function Diretor({ q, qualidade, parado, aoBaixar }: { q: React.RefObject<Quadro3D>; qualidade: Qualidade; parado: boolean; aoBaixar: () => void }) {
  const { gl, scene, camera, size } = useThree();
  const roteiro = useMemo(() => new Roteiro(), []);
  const mem = useRef({ y: -1, soma: 0, n: 0, mudou: true, apagado: false });

  const composer = useMemo(() => {
    if (qualidade !== "alta") return null;
    const alvo = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, alvo);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.65, 0.95));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, qualidade]);
  useEffect(() => () => composer?.dispose(), [composer]);

  useEffect(() => {
    composer?.setPixelRatio(gl.getPixelRatio());
    composer?.setSize(size.width, size.height);
    const medir = () => {
      roteiro.medir(window.innerWidth < 900);
      mem.current.mudou = true;
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [composer, gl, size, roteiro]);

  useEffect(() => {
    if (parado) return;
    const alvo = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      q.current.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener("pointermove", alvo, { passive: true });
    return () => window.removeEventListener("pointermove", alvo);
  }, [q, parado]);

  // Primeiro: calcula o quadro. Prioridade negativa = antes dos objetos.
  const suavizado = useRef(new THREE.Vector2());
  useFrame((_, dt) => {
    const e = q.current;
    const y = window.scrollY;
    if (!parado) e.tempo += Math.min(dt, 0.05);
    const a = roteiro.em(y, parado);
    e.a = a;
    if (!a) return;
    const cam = camera as THREE.PerspectiveCamera;
    const h = 2 * cam.position.z * Math.tan((cam.fov * Math.PI) / 360);
    const w = h * (size.width / size.height);
    e.centro.set(a.v.x * w, a.v.y * h, 0);
    e.raio = (a.v.esc * h) / 2;
    // Os elos são largos: em telas estreitas, a largura é que manda.
    if (a.v.elos > 0) e.raio = THREE.MathUtils.lerp(e.raio, Math.min(e.raio, w * (size.width < 900 ? 0.31 : 0.128)), a.v.elos);
    suavizado.current.lerp(e.mouse, 1 - Math.exp(-dt * 4));
    mem.current.mudou ||= y !== mem.current.y;
    mem.current.y = y;
  }, -1);

  // Por último: desenha (ou não, quando nada está à vista ou nada mudou).
  useFrame((_, dt) => {
    const a = q.current.a;
    const m = mem.current;
    if (!a) return;
    const vazio = a.v.pontos < 0.01 && a.v.fone < 0.01 && a.v.elos < 0.01 && a.v.vidro < 0.01;
    if (!m.mudou && (parado || vazio)) {
      if (m.apagado) return;
      m.apagado = true; // um quadro a mais, para fixar o estado final
    } else m.apagado = false;
    m.mudou = false;
    if (composer) composer.render();
    else gl.render(scene, camera);

    // Aparelho lento: baixa a qualidade sozinho.
    if (!vazio && dt < 0.5) {
      m.soma += dt;
      if (++m.n === 50) {
        if (m.soma / m.n > 1 / 34) aoBaixar();
        m.soma = m.n = 0;
      }
    }
  }, 1);

  return null;
}

export default function Cena({ parado, inicial, fixa }: { parado: boolean; inicial: Qualidade; fixa: boolean }) {
  const [qualidade, setQualidade] = useState<Qualidade>(inicial);
  const [pronta, setPronta] = useState(false);
  const q = useRef<Quadro3D>({ a: null, tempo: 4, raio: 1, centro: new THREE.Vector3(), mouse: new THREE.Vector2() });
  const n = useMemo(() => (inicial === "alta" ? 11000 : inicial === "media" ? 7000 : 4200), [inicial]);
  const dprMax = typeof window === "undefined" ? 1 : window.devicePixelRatio;
  const dpr = Math.min(dprMax, qualidade === "alta" ? 1.75 : qualidade === "media" ? 1.5 : 1);
  return (
    <Canvas
      className="ani-tela"
      data-pronta={pronta || undefined}
      aria-hidden
      dpr={dpr}
      camera={{ fov: 30, position: [0, 0, 10], near: 0.1, far: 40 }}
      gl={{ antialias: qualidade !== "alta", powerPreference: "high-performance", alpha: false, toneMapping: THREE.CustomToneMapping }}
      onCreated={() => requestAnimationFrame(() => setPronta(true))}
      style={{ position: "fixed", pointerEvents: "none" }}
    >
      <Diretor q={q} qualidade={qualidade} parado={parado} aoBaixar={() => !fixa && setQualidade((v) => (v === "alta" ? "media" : "baixa"))} />
      <Estudio />
      <directionalLight position={[-3, 5, 4]} intensity={1.4} />
      <pointLight position={[3, -3, 2]} intensity={5} color="#8dff2e" />
      <Fundo q={q} />
      <Nucleo q={q} leve={inicial !== "alta"} />
      <Leitura q={q} />
      <Elos q={q} />
      <Particulas q={q} n={n} />
      <Telefone q={q} />
    </Canvas>
  );
}
