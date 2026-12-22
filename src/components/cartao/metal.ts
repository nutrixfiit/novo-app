import * as THREE from "three";
import { A, DURACAO, L, RUIDO, VOLTA, fundo, soltarCena, type Cena } from "./base";

const LUZES = /* glsl */ `vec3 luzes(vec3 d){float a=atan(d.x,d.z);vec3 k=vec3(.008,.01,.018)+PRATA*.05*smoothstep(-.2,1.,d.y);
 k+=PRATA*1.25*smoothstep(.62,.80,d.y)*(1.-smoothstep(.93,.98,d.y));
 k+=VERDE*1.5*smoothstep(.20,.0,abs(d.x+.72+.22*d.y))*smoothstep(-.8,-.1,d.y);
 k+=CIANO*1.3*smoothstep(.17,.0,abs(d.x-.76+.15*d.y))*smoothstep(-.7,.2,d.y);
 k+=VIOLETA*.7*smoothstep(.10,.0,abs(d.y+.55+.1*sin(a*3.)))+PRATA*.45*smoothstep(.09,.0,abs(d.y+.80));
 k+=PRATA*.55*smoothstep(.035,.0,abs(d.y-.18-.12*sin(a*2.)));return k;}`;

const COR = /* glsl */ `precision highp float;varying vec3 n,w;${RUIDO}${LUZES}
void main(){vec3 N=normalize(n),v=normalize(w-cameraPosition);vec3 R=reflect(v,N);float f=pow(1.-max(0.,dot(-v,N)),3.);
 vec3 k=luzes(R)*(.85+.6*f);float ph=dot(N,-v)*7.+w.y*.8;k+=(.5+.5*sin(ph))*mix(VERDE,CIANO,.5+.5*sin(ph*.7+1.))*.35*f+VIOLETA*f*.28;
 gl_FragColor=vec4(k/(1.+k*.35),1.);}`;

/** Escultura de metal líquido: cada semana entra na forma como uma onda de direção e força próprias. */
export function cenaMetal(gl: THREE.WebGLRenderer, adesoes: number[]): Cena {
  const semanas = (adesoes.length ? adesoes : [1]).slice(-8);
  const n = semanas.length;
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, L / A, 0.1, 100);
  cam.position.set(0, 0, 9);
  const t = { value: 0 };
  const amp = { value: 1 };
  cena.add(
    fundo({ t }, `void main(){vec2 u=vec2(q.x*.5625,q.y);vec2 m=.25*vec2(cos(t),sin(t));float n=fbm(u*1.6+m+fbm(u*2.2-m)*1.4);vec3 k=vec3(.012,.015,.03);
   k+=VERDE*.20*exp(-3.2*length(u-vec2(-.42,.55)))*(.4+n)+CIANO*.20*exp(-3.*length(u-vec2(.5,.1)))*(.4+n)+VIOLETA*.17*exp(-3.*length(u-vec2(-.3,-.35)))*(.4+n);
   float R=length(u-vec2(0,.24));k+=PRATA*.07*exp(-160.*abs(R-.44))+PRATA*.04*exp(-220.*abs(R-.49));gl_FragColor=vec4(k,1.);}`),
  );
  const ondas = Array.from({ length: Math.max(6, n) }, (_, i) => {
    const a = semanas[i % n]!;
    const g = i * 2.399;
    const y = 1 - (2 * (i + 0.5)) / Math.max(6, n);
    const s = Math.sqrt(1 - y * y);
    const f = (v: number) => v.toFixed(3);
    return `d+=${f((0.05 + 0.1 * (1 - a) + 0.008 * i) * (n > 6 ? 6 / n : 1))}*sin(${f(1.7 + i * 0.42)}*dot(p,vec3(${f(s * Math.cos(g))},${f(y)},${f(s * Math.sin(g))}))*1.7+${i % 2 ? "" : "-"}t*${1 + (i % 2)}.+${f(i * 1.7 + n * 0.9)}+d*2.2);`;
  }).join("");
  const corpo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 90),
    new THREE.ShaderMaterial({
      uniforms: { t, amp },
      vertexShader: `uniform float t,amp;varying vec3 n,w;
      float D(vec3 p){float d=0.;${ondas}return d;}
      vec3 F(vec3 p){return p*(1.42+amp*D(p));}
      void main(){vec3 p=normalize(position);vec3 a=normalize(abs(p.y)<.9?cross(p,vec3(0,1,0)):cross(p,vec3(1,0,0))),b=cross(p,a);float e=.004;
      vec3 f=F(p);n=normalize(cross(F(normalize(p+a*e))-f,F(normalize(p+b*e))-f));if(dot(n,p)<0.)n=-n;
      n=mat3(modelMatrix)*n;vec4 m=modelMatrix*vec4(f,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
      fragmentShader: COR,
    }),
  );
  corpo.frustumCulled = false;
  corpo.position.y = 0.62;
  corpo.scale.setScalar(0.63);
  cena.add(corpo);
  const gotaGeo = new THREE.SphereGeometry(1, 40, 28);
  const gotaMat = new THREE.ShaderMaterial({
    vertexShader: "varying vec3 n,w;void main(){n=mat3(modelMatrix)*normal;vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}",
    fragmentShader: COR,
  });
  const gotas = semanas.map((a, i) => {
    const m = new THREE.Mesh(gotaGeo, gotaMat);
    m.scale.setScalar(0.045 + 0.07 * a * (0.6 + (0.4 * ((i * 37) % 5)) / 4));
    cena.add(m);
    return m;
  });
  return {
    brilho: 0.5,
    desenhar(s) {
      const T = (s / DURACAO) * VOLTA;
      t.value = T;
      amp.value = 1 + 0.25 * Math.sin(T * 2);
      corpo.rotation.set(0.25 * Math.sin(T), T, 0.12 * Math.cos(T));
      gotas.forEach((m, i) => {
        const a = T + (i * VOLTA) / n;
        const x = 1.36 * Math.cos(a);
        m.position.set(x * 0.93, 0.62 + x * 0.45 + 0.12 * Math.sin(T * 2 + i), 1.36 * Math.sin(a));
      });
      gl.render(cena, cam);
    },
    soltar: () => soltarCena(cena),
  };
}
