// Voz da Luna com os recursos do próprio navegador (sem custo): reconhecimento e síntese de fala.

interface Resultado {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}
export interface Reconhecimento {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: Resultado) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export function criarReconhecimento(): Reconhecimento | null {
  const w = window as unknown as Record<string, (new () => Reconhecimento) | undefined>;
  const Classe = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Classe) return null;
  const r = new Classe();
  r.lang = "pt-BR";
  r.interimResults = true;
  r.continuous = false;
  return r;
}

export const textoOuvido = (e: Resultado) =>
  Array.from(e.results)
    .map((r) => r[0]?.transcript ?? "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

const PREFERIDAS = /francisca|luciana|thalita|leila|maria|google/i;
function escolherVoz(): SpeechSynthesisVoice | undefined {
  const pt = speechSynthesis.getVoices().filter((v) => /^pt[-_]BR/i.test(v.lang));
  return pt.find((v) => PREFERIDAS.test(v.name)) ?? pt[0];
}

/** Separa as frases já completas de um texto que ainda está chegando. */
export function frasesCompletas(texto: string): { frases: string[]; resto: string } {
  const frases: string[] = [];
  let resto = texto;
  // Exige espaço depois do ponto, para não cortar "1.850 kcal" ou "2.5".
  for (let m = /^[\s\S]*?[.!?…]+\s+/.exec(resto); m; m = /^[\s\S]*?[.!?…]+\s+/.exec(resto)) {
    frases.push(m[0].trim());
    resto = resto.slice(m[0].length);
  }
  return { frases, resto };
}

export function falar(texto: string, aoPulsar: () => void, aoTerminar: () => void) {
  const f = new SpeechSynthesisUtterance(texto.replace(/(\d) ?g\b/g, "$1 gramas").replace(/\bkcal\b/g, "calorias"));
  f.lang = "pt-BR";
  const voz = escolherVoz();
  if (voz) f.voice = voz;
  f.rate = 1.05;
  f.onboundary = aoPulsar;
  f.onend = aoTerminar;
  f.onerror = aoTerminar;
  speechSynthesis.speak(f);
  return f;
}
