import * as THREE from "three";
import { A, DURACAO, L, RUIDO, VOLTA, fundo, sorteio, soltarCena, type Cena } from "./base";

/** Passadas completas dentro do laço (cada uma dura ~0,7 s, o ritmo da captura). */
const PASSADAS = 11;
/** Ossos da cabeça e das mãos (ordem de OS em scripts/gerar_corredor.py). */
const DENSOS = new Set([5, 9, 17]);

interface Corpo {
  geo: THREE.BufferGeometry;
  ossos: THREE.DataTexture;
  nOssos: number;
  nQuadros: number;
}

/** Lê o arquivo gerado por scripts/gerar_corredor.py. */
export function lerCorpo(b: ArrayBuffer): Corpo {
  const [nv, ni, nOssos, nQuadros] = new Uint32Array(b, 0, 4) as unknown as [number, number, number, number];
  const escala = new Float32Array(b, 16, 1)[0]!;
  let o = 20;
  const pega = <T>(C: new (b: ArrayBuffer, o: number, n: number) => T, n: number, bytes: number) => {
    const a = new C(b, o, n);
    o += n * bytes;
    return a;
  };
  const pm = pega(Int16Array, nv * 4, 2);
  const normais = pega(Int8Array, nv * 4, 1);
  const osso = pega(Uint8Array, nv * 4, 1);
  const peso = pega(Uint8Array, nv * 4, 1);
  const ind = pega(Uint16Array, ni + (ni % 2), 2).subarray(0, ni);
  const mats = pega(Float32Array, nOssos * nQuadros * 12, 4);
  const pos = new Float32Array(nv * 3);
  const mat = new Float32Array(nv);
  for (let i = 0; i < nv; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = pm[i * 4 + k]! * escala;
    mat[i] = pm[i * 4 + 3]!;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("nor", new THREE.BufferAttribute(normais, 4, true));
  geo.setAttribute("osso", new THREE.BufferAttribute(new Float32Array(osso), 4));
  geo.setAttribute("peso", new THREE.BufferAttribute(peso, 4, true));
  geo.setAttribute("mat", new THREE.BufferAttribute(mat, 1));
  geo.setIndex(new THREE.BufferAttribute(ind, 1));
  const ossos = new THREE.DataTexture(mats, nOssos * 3, nQuadros, THREE.RGBAFormat, THREE.FloatType);
  ossos.needsUpdate = true;
  return { geo, ossos, nOssos, nQuadros };
}

/** Posição do corpo em qualquer ponto do ciclo, calculada na placa de vídeo. O corredor vai para +x. */
const POSE = /* glsl */ `
uniform highp sampler2D ossos;uniform float quadros;
mat3x4 osso1(int b,int f){return mat3x4(texelFetch(ossos,ivec2(b*3,f),0),texelFetch(ossos,ivec2(b*3+1,f),0),texelFetch(ossos,ivec2(b*3+2,f),0));}
mat3x4 pele(vec4 o,vec4 p,float fase){float x=fract(fase)*quadros;int a=int(x),b=a+1>=int(quadros)?0:a+1;float f=fract(x);mat3x4 m=mat3x4(0.);
 for(int i=0;i<4;i++){if(p[i]<=0.)continue;int k=int(o[i]+.5);m+=p[i]*(osso1(k,a)*(1.-f)+osso1(k,b)*f);}return m;}
vec3 lado(vec3 p){return vec3(p.z,p.y,-p.x);}
`;

const ESTADIO = /* glsl */ `
float hh(float x){return fract(sin(x*127.1)*43758.5453);}
vec3 estadio(vec3 ro,vec3 rd){vec3 k=mix(vec3(.010,.014,.026),vec3(.003,.004,.010),smoothstep(0.,.7,rd.y));
 k+=CIANO*.10*exp(-7.*abs(rd.y-.02))+VERDE*.05*exp(-3.*abs(rd.y));
 for(int j=0;j<2;j++){float Z=-7.-9.*float(j);float T=(Z-ro.z)/rd.z;if(T<0.)continue;vec3 p=ro+rd*T;
  float row=floor(p.y/.42);float r1=hh(row+float(j)*31.);
  if(row>=0.&&row<26.){float x=p.x+t*16.*(1.+floor(r1*2.))/6.2831853+floor(r1*40.);float cell=floor(x/8.);float f=fract(x/8.);
   float cw=mod(cell,2.);float r2=hh(row*7.+cw*3.+float(j));float len=.25+.5*r2;
   float a=smoothstep(0.,.03,f)*smoothstep(len,len*.2,f);float th=.018+.03*hh(row*3.+cw);
   float ln=smoothstep(th,.0,abs(fract(p.y/.42)-.5)*.42);
   vec3 cc=r2<.45?VERDE:(r2<.8?CIANO:(r2<.92?PRATA:VIOLETA));k+=cc*ln*a*step(.35,hh(row*5.+cw+float(j)*9.))*(j==0?1.:.6)*smoothstep(9.,2.5,p.y);}}
 for(int i=0;i<4;i++){vec3 l=normalize(vec3(-7.5+5.*float(i),6.6,-16.));float d=length(rd.xy/max(.1,-rd.z)-l.xy/-l.z);k+=PRATA*step(rd.z,0.)*(.0016/(d*d+.0016)*1.1+.045*exp(-5.*d));}
 return k;}`;

export function cenaCorrida(gl: THREE.WebGLRenderer, corpo: Corpo, tracos = 2600): Cena {
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, L / A, 0.1, 200);
  const u = {
    t: { value: 0 },
    fase: { value: 0 },
    ossos: { value: corpo.ossos },
    quadros: { value: corpo.nQuadros },
    cp: { value: new THREE.Vector3() },
    iv: { value: new THREE.Matrix4() },
    forca: { value: 1 },
  };
  cena.add(
    fundo(u, `uniform vec3 cp;uniform mat4 iv;${ESTADIO}
   void main(){vec4 a=iv*vec4(q,1.,1.);vec3 rd=normalize(a.xyz/a.w-cp);vec3 k;
   if(rd.y>=0.)k=estadio(cp,rd);else{float T=-cp.y/rd.y;vec3 p=cp+rd*T;float mx=p.x+t*32./6.2831853;
    float longe=1./(1.+T*.12);vec2 g=vec2(vn(vec2(mod(mx,32.)*1.,p.z*14.))-.5,vn(vec2(mod(mx,32.)*3.,p.z*18.+9.))-.5)*.05*longe;
    vec3 R=normalize(vec3(rd.x+g.x,-rd.y+abs(g.y)*.5,rd.z+g.y));vec3 s=estadio(p,R);float fr=.22+.78*pow(1.-max(0.,-rd.y),4.);
    k=s*fr+vec3(.006,.010,.016);
    float z=(p.z+.62)/1.24;float li=.62-abs(fract(z)-.5)*1.24;float w=.018+.0012*T;float raia=smoothstep(w,w*.3,li);
    float id=floor(z+.5);float pulso=.55+.45*sin(mx*6.2831853/4.+id);vec3 lc=mix(VERDE,CIANO,smoothstep(-3.,3.,id));
    k+=lc*(raia+.0157/(li*9.+.12))*pulso*exp(-.05*T)*smoothstep(-6.8,-6.,p.z);
    k*=1.-.65*exp(-6.*dot(p.xz*vec2(.8,1.4),p.xz*vec2(.8,1.4)));}
   k*=1.-.5*pow(length(q*vec2(.75,.6)),3.);k*=1.-.62*smoothstep(-.18,-.7,q.y);
   gl_FragColor=vec4(k/(1.+k*.25),1.);}`),
  );

  const vert = (espelho: boolean) => `attribute vec4 nor,osso,peso;attribute float mat;varying vec3 w,n;varying float vm;uniform float fase;${POSE}
   void main(){mat3x4 m=pele(osso,peso,fase);w=lado(vec4(position,1.)*m);n=lado(vec4(nor.xyz,0.)*m);vm=mat;vec3 p=w;${espelho ? "p.y=-p.y;p.x+=.006*sin(p.y*50.);" : ""}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const atleta = new THREE.Mesh(
    corpo.geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      vertexShader: vert(false),
      fragmentShader: `precision highp float;varying vec3 w,n;varying float vm;uniform float t;${RUIDO}
      void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);if(dot(N,v)<0.&&vm>1.5)N=-N;float nv=max(0.,dot(N,v));vec3 R=reflect(-v,N);float f=pow(1.-nv,2.6);
       int m=int(vm+.5);vec3 base=m==0?vec3(.150,.098,.075):(m==1?vec3(.012,.016,.024):(m==2?vec3(.020,.017,.018):vec3(.20,.21,.23)));
       float esp=m==0?.30:(m==1?.55:(m==2?.45:.35));
       vec3 chave=normalize(vec3(.45,.75,.55));float d=max(0.,dot(N,chave));
       vec3 k=base*(.18+1.35*d)+PRATA*esp*pow(max(0.,dot(N,normalize(chave+v))),m==1?38.:22.)*.55;
       k+=PRATA*(m==1?.10:.05)*smoothstep(.35,.95,R.y);
       float tras=pow(max(0.,dot(N,normalize(vec3(-1.,.25,-.45)))),1.6),frente=pow(max(0.,dot(N,normalize(vec3(.95,.45,-.55)))),1.6);
       k+=VERDE*1.7*tras*(.10+f)+CIANO*1.8*frente*(.10+f)+mix(VERDE,CIANO,smoothstep(-.3,.45,w.x))*f*.55;
       if(m==1){float s=abs(fract(w.y*9.+w.x*3.-t*8./6.2831853*2.)-.5);k+=mix(VERDE,CIANO,smoothstep(.4,1.5,w.y))*smoothstep(.05,.0,s)*(.10+.5*f);}
       if(m==3)k+=VERDE*.55*smoothstep(-.25,-.8,N.y);
       gl_FragColor=vec4(k/(1.+k*.3),1.);}`,
    }),
  );
  atleta.frustumCulled = false;
  cena.add(atleta);
  const reflexo = new THREE.Mesh(
    corpo.geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: vert(true),
      fragmentShader: `precision highp float;varying vec3 w,n;varying float vm;${RUIDO}void main(){float f=pow(1.-abs(normalize(n).z),2.);gl_FragColor=vec4(mix(VERDE,CIANO,smoothstep(-.4,.5,w.x))*(.03+.35*f),.5*exp(-w.y*1.6));}`,
    }),
  );
  reflexo.frustumCulled = false;
  reflexo.renderOrder = -1;
  cena.add(reflexo);

  // Rastro: pontos do corpo em instantes anteriores, levados para trás como fios de luz.
  const r = sorteio(11);
  const TR = 30;
  const passo = new Float32Array((TR - 1) * 2);
  for (let i = 0; i < TR - 1; i++) passo.set([i / (TR - 1), (i + 1) / (TR - 1)], i * 2);
  const src = corpo.geo.attributes;
  const n = src.position!.count;
  const cp = new Float32Array(tracos * 3);
  const co = new Float32Array(tracos * 4);
  const cw = new Float32Array(tracos * 4);
  const cr = new Float32Array(tracos * 2);
  for (let i = 0; i < tracos; i++) {
    // Cabeça, cabelo e mãos têm muito mais vértices: entram menos, para o rastro cobrir o corpo todo.
    const denso = (v: number) => src.mat!.getX(v) === 2 || DENSOS.has(src.osso!.getX(v));
    let v = Math.floor(r() * n);
    for (let k = 0; k < 8 && denso(v) && r() < 0.88; k++) v = Math.floor(r() * n);
    for (let k = 0; k < 3; k++) cp[i * 3 + k] = src.position!.getComponent(v, k);
    for (let k = 0; k < 4; k++) {
      co[i * 4 + k] = src.osso!.getComponent(v, k);
      cw[i * 4 + k] = src.peso!.getComponent(v, k);
    }
    cr.set([r(), r()], i * 2);
  }
  const lg = new THREE.InstancedBufferGeometry();
  lg.instanceCount = tracos;
  lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(passo.length * 3), 3));
  lg.setAttribute("s", new THREE.BufferAttribute(passo, 1));
  lg.setAttribute("cp", new THREE.InstancedBufferAttribute(cp, 3));
  lg.setAttribute("osso", new THREE.InstancedBufferAttribute(co, 4));
  lg.setAttribute("peso", new THREE.InstancedBufferAttribute(cw, 4));
  lg.setAttribute("cr", new THREE.InstancedBufferAttribute(cr, 2));
  const rastro = new THREE.LineSegments(
    lg,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute float s;attribute vec3 cp;attribute vec4 osso,peso;attribute vec2 cr;uniform float t,fase;varying vec3 c;varying float al;${POSE}${RUIDO}
      void main(){float atras=s*(.18+.62*cr.x*cr.x);vec3 p=lado(vec4(cp,1.)*pele(osso,peso,fase-atras*${(PASSADAS / DURACAO).toFixed(4)}));
       p.x-=atras*3.1;p.y+=atras*.12*sin(cr.y*80.+t*3.+s*5.);p.z+=atras*.14*cos(cr.y*50.+t*2.);p.y=max(p.y,.004);
       c=mix(VERDE,CIANO,smoothstep(.2,1.6,p.y));c=mix(c,PRATA,step(.9,cr.y)*.8);c=mix(c,VIOLETA,smoothstep(.45,1.,s)*.6);al=(1.-s)*(1.-s);
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: "precision highp float;varying vec3 c;varying float al;uniform float forca;void main(){gl_FragColor=vec4(c,al*.26*forca);}",
    }),
  );
  rastro.frustumCulled = false;
  cena.add(rastro);

  return {
    brilho: 0.6,
    desenhar(s) {
      const T = (s / DURACAO) * VOLTA;
      u.t.value = T;
      u.fase.value = (s / DURACAO) * PASSADAS;
      u.forca.value = gl.domElement.width / L; // linhas têm sempre 1 px
      const an = 0.42 + 0.36 * Math.sin(T);
      cam.position.set(Math.sin(an) * 7.3, 0.55 + 0.2 * Math.cos(T), Math.cos(an) * 7.3);
      cam.lookAt(-0.04, 0.45, 0);
      cam.updateMatrixWorld();
      u.cp.value.copy(cam.position);
      u.iv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
      gl.render(cena, cam);
    },
    soltar() {
      soltarCena(cena);
      corpo.ossos.dispose();
    },
  };
}
