import { A, DURACAO, L } from "./base";
import type { Cartao } from "./desenho";

const FPS = 30;
const BITRATE = 12_000_000;

export async function gerarImagem(c: Cartao): Promise<File> {
  const antes = [c.canvas.width, c.canvas.height] as const;
  c.tamanho(L, A);
  try {
    c.desenhar(5, true);
    const b = await new Promise<Blob>((ok, erro) => c.canvas.toBlob((x) => (x ? ok(x) : erro(new Error("imagem"))), "image/png"));
    return new File([b], "minha-conquista-nutrix.png", { type: "image/png" });
  } finally {
    c.tamanho(...antes);
  }
}

/** Grava o laço inteiro em MP4 (H.264) no próprio aparelho. Devolve null se o navegador não sabe gravar vídeo. */
export async function gerarVideo(c: Cartao, progresso: (p: number) => void, parar: AbortSignal): Promise<File | null> {
  if (typeof VideoEncoder === "undefined") return null;
  const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, canEncodeVideo } = await import("mediabunny");
  if (!(await canEncodeVideo("avc", { width: L, height: A, bitrate: BITRATE }))) return null;

  const antes = [c.canvas.width, c.canvas.height] as const;
  const alvo = new BufferTarget();
  const saida = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: alvo });
  c.tamanho(L, A);
  try {
    const fonte = new CanvasSource(c.canvas, { codec: "avc", bitrate: BITRATE });
    saida.addVideoTrack(fonte, { frameRate: FPS });
    await saida.start();
    const n = DURACAO * FPS;
    for (let i = 0; i < n; i++) {
      parar.throwIfAborted();
      c.desenhar(i / FPS);
      await fonte.add(i / FPS, 1 / FPS);
      progresso((i + 1) / n);
      if (i % 3 === 0) await new Promise((r) => setTimeout(r)); // deixa a tela respirar
    }
    await saida.finalize();
    return new File([alvo.buffer!], "minha-conquista-nutrix.mp4", { type: "video/mp4" });
  } catch (e) {
    if (saida.state !== "finalized") await saida.cancel().catch(() => {});
    throw e;
  } finally {
    c.tamanho(...antes);
  }
}

export function baixar(f: File) {
  const url = URL.createObjectURL(f);
  const a = document.createElement("a");
  a.href = url;
  a.download = f.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
