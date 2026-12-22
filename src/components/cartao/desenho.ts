import * as THREE from "three";
import type { Atleta, Estilo, Textos } from "@/lib/cartao/resumo";
import { A, DURACAO, L, sorteio, suave, type Cena } from "./base";
import { cenaCorrida, lerCorpo } from "./corrida";
import { cenaGalaxia } from "./galaxia";
import { cenaMetal } from "./metal";

const FONTE = '"Inter", system-ui, sans-serif';
const MARGEM = 100;

export interface Pedido {
  estilo: Estilo;
  atleta: Atleta;
  adesoes: number[];
  textos: Textos;
}

function tela(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

async function imagem(src: string) {
  const i = new Image();
  i.src = src;
  await i.decode();
  return i;
}

/** Desenha o cartão inteiro (cena 3D, brilho, grão, logo e textos) num canvas 9:16. */
export class Cartao {
  private constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly gl: THREE.WebGLRenderer,
    private readonly cena: Cena,
    private readonly logo: HTMLImageElement,
    private readonly estilo: Estilo,
    public textos: Textos,
  ) {}

  private readonly peq = [4, 8, 16, 32].map((d) => tela(L / d, A / d));
  private readonly grao = (() => {
    const c = tela(256, 256);
    const x = c.getContext("2d")!;
    const d = x.createImageData(256, 256);
    const r = sorteio(3);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.floor(r() * 256);
      d.data.set([v, v, v, 9], i);
    }
    x.putImageData(d, 0, 0);
    return c;
  })();

  static async criar(canvas: HTMLCanvasElement, p: Pedido): Promise<Cartao> {
    const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    try {
      gl.outputColorSpace = THREE.LinearSRGBColorSpace;
      gl.setSize(canvas.width, canvas.height, false);
      gl.setClearColor(0x04050a);
      const [logo, corpo] = await Promise.all([
        imagem("/logo-nutrix-escuro.svg"),
        p.estilo === "corrida"
          ? fetch(`/cartao/corredor-${p.atleta}.bin`).then((r) => {
              if (!r.ok) throw new Error("corredor");
              return r.arrayBuffer();
            })
          : null,
        ...[500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Inter"`, "0123%ção")),
      ]);
      const cena = corpo ? cenaCorrida(gl, lerCorpo(corpo)) : p.estilo === "metal" ? cenaMetal(gl, p.adesoes) : cenaGalaxia(gl, p.textos.numero, FONTE);
      return new Cartao(canvas, gl, cena, logo, p.estilo, p.textos);
    } catch (e) {
      gl.dispose();
      gl.forceContextLoss();
      throw e;
    }
  }

  tamanho(w: number, h: number) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.setSize(w, h, false);
  }

  soltar() {
    this.cena.soltar();
    this.gl.dispose();
    this.gl.forceContextLoss();
  }

  /** Desenha o instante t. Com fixo=true, os textos aparecem inteiros (capa e movimento reduzido). */
  desenhar(t: number, fixo = false) {
    this.cena.desenhar(t);
    const c = this.canvas.getContext("2d")!;
    const { width: w, height: h } = this.canvas;
    const src = this.gl.domElement;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.drawImage(src, 0, 0, w, h);
    this.brilhar(c, src, w, h);
    c.setTransform(w / L, 0, 0, h / A, 0, 0);

    const f = Math.round(t * 30);
    c.globalCompositeOperation = "overlay";
    for (let y = -((f * 137) % 256); y < A; y += 256) for (let x = -((f * 211) % 256); x < L; x += 256) c.drawImage(this.grao, x, y);
    c.globalCompositeOperation = "source-over";

    c.drawImage(this.logo, (L - 300) / 2 + 4, 262, 300, (300 * 92) / 500);
    this.escrever(c, fixo ? 5 : t, fixo);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** Brilho por reduções sucessivas (ctx.filter não existe em todos os Safari). */
  private brilhar(c: CanvasRenderingContext2D, src: HTMLCanvasElement, w: number, h: number) {
    let de: HTMLCanvasElement = src;
    this.peq.forEach((p, i) => {
      const x = p.getContext("2d")!;
      x.globalCompositeOperation = "copy";
      x.drawImage(de, 0, 0, p.width, p.height);
      if (i === 0) {
        x.globalCompositeOperation = "multiply"; // só o que já é claro continua brilhando
        x.drawImage(p, 0, 0);
      }
      de = p;
    });
    c.globalCompositeOperation = "lighter";
    c.imageSmoothingQuality = "high";
    [0.35, 0.4, 0.4, 0.35].forEach((a, i) => {
      c.globalAlpha = Math.min(1, a * this.cena.brilho * 1.5);
      c.drawImage(this.peq[i]!, 0, 0, w, h);
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  private escrever(c: CanvasRenderingContext2D, t: number, fixo: boolean) {
    const { textos: x, estilo } = this;
    const fim = estilo === "galaxia" ? 7 : 7.35;
    const sobe = (a: number, f: () => void) => {
      const k = fixo ? 1 : suave(a, a + 0.7, t);
      c.save();
      c.globalAlpha = fixo ? 1 : k * (1 - suave(fim, fim + 0.5, t));
      c.translate(0, (1 - k) * 36);
      f();
      c.restore();
    };
    const linha = (s: string, px: number, y: number, tam: number, peso: number, cor: string | CanvasGradient, esp = 0, max = L - 2 * MARGEM) => {
      c.textAlign = "center";
      c.fillStyle = cor;
      c.letterSpacing = `${esp}px`;
      c.font = `${peso} ${tam}px ${FONTE}`;
      const m = c.measureText(s).width;
      if (m > max) c.font = `${peso} ${(tam * max) / m}px ${FONTE}`;
      c.fillText(s, px + esp / 2, y);
      c.letterSpacing = "0px";
    };
    const prata = (y: number, tam: number) => {
      const g = c.createLinearGradient(0, y - tam * 0.75, 0, y);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#aab0ba");
      return g;
    };
    const detalhes = (y: number) => {
      const n = x.detalhes.length;
      if (!n) return;
      const col = Math.min(300, (L - 2 * MARGEM) / n);
      const x0 = L / 2 - (col * n) / 2;
      x.detalhes.forEach(([v, r], i) => {
        const px = x0 + col * (i + 0.5);
        linha(v, px, y, 50, 700, "#ffffff", -1, col - 24);
        linha(r, px, y + 40, 25, 500, "rgba(212,215,220,.78)", 0.5, col - 20);
        if (i) {
          c.fillStyle = "rgba(212,215,220,.22)";
          c.fillRect(x0 + col * i, y - 42, 1.5, 84);
        }
      });
    };

    if (estilo === "corrida") {
      const num = x.conta != null && !fixo && t < fim ? `${Math.round(x.conta * suave(0.2, 2.4, t))}%` : x.numero;
      sobe(0.1, () => linha(num, L / 2, 1345, x.conta != null ? 180 : 140, 800, prata(1345, 180), -7));
      sobe(0.5, () => linha(x.frase, L / 2, 1412, 48, 600, "#D4D7DC", -0.5));
      const n = x.barras.length;
      if (n)
        sobe(0.8, () => {
          const vao = 14;
          const larg = Math.min(104, (660 - vao * (n - 1)) / n);
          const x0 = L / 2 - (larg * n + vao * (n - 1)) / 2;
          const g = c.createLinearGradient(x0, 0, L - x0, 0);
          g.addColorStop(0, "#2BD67B");
          g.addColorStop(1, "#38BDF8");
          x.barras.forEach((a, i) => {
            const px = x0 + i * (larg + vao);
            const k = fixo ? a : a * suave(1 + i * 0.15, 1.6 + i * 0.15, t);
            const barra = (lw: number, cor: string | CanvasGradient) => {
              c.fillStyle = cor;
              c.beginPath();
              c.roundRect(px, 1448, lw, 10, 5);
              c.fill();
            };
            barra(larg, "rgba(212,215,220,.18)");
            if (k > 0.02) barra(Math.max(10, larg * k), g);
          });
        });
      sobe(1.1, () => detalhes(n ? 1536 : 1510));
    } else if (estilo === "metal") {
      sobe(0.3, () => linha(x.numero, L / 2, 1335, 150, 800, prata(1335, 150), -6));
      sobe(0.55, () => linha(x.frase, L / 2, 1420, 62, 600, "#2BD67B", -1));
      sobe(0.9, () => detalhes(1530));
    } else {
      sobe(2.7, () => linha(x.frase, L / 2, 1290, 92, 800, "#ffffff", -3));
      sobe(3.1, () => detalhes(1450));
    }
  }
}

export { DURACAO };
