"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSombreador, type Quadro3D } from "./Cena";

export const TELAS = ["/landing/tela-1.webp", "/landing/tela-2.webp", "/landing/tela-3.webp", "/landing/tela-4.webp"];

const L = 0.92, A = 1.92, P = 0.085, R = 0.145;

const V_TELA = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }";
const F_TELA = `
            varying vec2 vUv; uniform sampler2D uA, uB; uniform float uM, uG;
            void main(){
              vec2 t = vec2(${(L - 0.056).toFixed(4)}, ${(A - 0.056).toFixed(4)}); float r = ${(R - 0.028).toFixed(4)};
              vec2 p = abs((vUv-.5)*t)-t*.5+r; float d = length(max(p,0.))+min(max(p.x,p.y),0.)-r;
              float w = fwidth(d); float a = 1.-smoothstep(-w,w,d);
              // a tela nova empurra a antiga, como no app
              float m = smoothstep(0.,1.,uM);
              vec2 ua = vUv + vec2(m*.28,0.), ub = vUv - vec2(1.-m,0.);
              vec3 c = texture2D(uA, ua).rgb*(1.-m*.6);
              if (ub.x > 0.) c = texture2D(uB, ub).rgb;
              // reflexo diagonal que corre com o giro
              float f = vUv.x*.8+vUv.y*.6-.75+uG*1.6;
              c = c*.92 + vec3(.05,.056,.052)*smoothstep(.16,.0,abs(f))+vec3(.022)*smoothstep(.05,0.,abs(f-.26));
              gl_FragColor = vec4(c, a);
              #include <colorspace_fragment>
            }`;

function contorno(l: number, a: number, r: number) {
  const s = new THREE.Shape(), x = -l / 2, y = -a / 2;
  s.moveTo(x + r, y).lineTo(x + l - r, y).absarc(x + l - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + l, y + a - r).absarc(x + l - r, y + a - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + a).absarc(x + r, y + a - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Celular em metal e vidro. As telas só são baixadas quando a seção se aproxima. */
export default function Telefone({ q }: { q: React.RefObject<Quadro3D> }) {
  const gl = useThree((s) => s.gl);
  const ref = useRef<THREE.Group>(null);
  const texturas = useRef<(THREE.Texture | null)[]>([null, null, null, null]);
  const vazia = useMemo(() => {
    const t = new THREE.DataTexture(new Uint8Array([8, 10, 10, 255]), 1, 1);
    t.needsUpdate = true;
    return t;
  }, []);
  const mat = useSombreador(() => ({ transparent: true, uniforms: { uA: { value: vazia as THREE.Texture }, uB: { value: vazia as THREE.Texture }, uM: { value: 0 }, uG: { value: 0 } }, vertexShader: V_TELA, fragmentShader: F_TELA }));
  const uniforms = mat.uniforms;

  const geo = useMemo(() => {
    const corpo = new THREE.ExtrudeGeometry(contorno(L - 0.03, A - 0.03, R - 0.015), { depth: P - 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 5, curveSegments: 20 });
    corpo.translate(0, 0, -(P - 0.03) / 2);
    const vidro = new THREE.ShapeGeometry(contorno(L - 0.022, A - 0.022, R - 0.011), 20);
    return { corpo, vidro, tela: new THREE.PlaneGeometry(L - 0.056, A - 0.056) };
  }, []);

  useEffect(() => {
    const secao = document.querySelector('[data-cena="experiencia"]');
    if (!secao) return;
    const carregador = new THREE.TextureLoader();
    const obs = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        TELAS.forEach((url, i) =>
          carregador.load(url, (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
            texturas.current[i] = t;
          }),
        );
      },
      { rootMargin: "150% 0px" },
    );
    obs.observe(secao);
    return () => {
      obs.disconnect();
      texturas.current.forEach((t) => t?.dispose());
    };
  }, [gl]);

  useFrame(() => {
    const { a, tempo, raio, centro, mouse } = q.current;
    const o = ref.current;
    if (!a || !o) return;
    const k = a.v.fone;
    o.visible = k > 0.01;
    if (!o.visible) return;
    // Entra de costas, girando, e sai do mesmo jeito.
    const fora = 1 - k;
    o.position.set(centro.x, centro.y - fora * raio * 2.4 + Math.sin(tempo * 0.7) * 0.025 * raio, 0);
    o.scale.setScalar(raio * (1 - fora * 0.25));
    o.rotation.set(0.07 - mouse.y * 0.07 + fora * 0.5, a.v.foneGiro + mouse.x * 0.1 - fora * 3.4, -a.v.foneGiro * 0.13);
    const t = Math.min(3, Math.max(0, a.v.tela)), i = Math.floor(t);
    uniforms.uA.value = texturas.current[i] ?? vazia;
    uniforms.uB.value = texturas.current[Math.min(3, i + 1)] ?? vazia;
    uniforms.uM.value = t - i;
    uniforms.uG.value = o.rotation.y;
  });

  return (
    <group ref={ref} visible={false}>
      <mesh geometry={geo.corpo}>
        <meshStandardMaterial color="#8f9693" metalness={1} roughness={0.24} envMapIntensity={1.5} />
      </mesh>
      {/* frente */}
      <mesh geometry={geo.vidro} position-z={P / 2 + 0.0012}>
        <meshStandardMaterial color="#020303" metalness={0.2} roughness={0.12} envMapIntensity={0.5} />
      </mesh>
      <mesh geometry={geo.tela} position-z={P / 2 + 0.003} renderOrder={9} material={mat} />
      {/* costas */}
      <mesh geometry={geo.vidro} position-z={-P / 2 - 0.0012} rotation-y={Math.PI}>
        <meshStandardMaterial color="#121514" metalness={0.5} roughness={0.38} />
      </mesh>
      <group position={[0.22, 0.68, -P / 2 - 0.012]}>
        <mesh>
          <boxGeometry args={[0.36, 0.36, 0.022]} />
          <meshStandardMaterial color="#1b1f1e" metalness={0.7} roughness={0.3} />
        </mesh>
        {[[-0.08, 0.08], [0.08, 0.08], [0, -0.08]].map(([x, y]) => (
          <mesh key={`${x}${y}`} position={[x!, y!, -0.016]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.062, 0.066, 0.024, 32]} />
            <meshStandardMaterial color="#050606" metalness={0.9} roughness={0.12} />
          </mesh>
        ))}
      </group>
      {/* botões */}
      {([[L / 2, 0.3, 0.2], [-L / 2, 0.42, 0.12], [-L / 2, 0.25, 0.12]] as const).map(([x, y, h]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0]}>
          <boxGeometry args={[0.012, h, 0.03]} />
          <meshStandardMaterial color="#8f9693" metalness={1} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}
