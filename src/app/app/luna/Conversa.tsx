"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Mic, Square, Volume2, VolumeX } from "lucide-react";
import Esfera, { type EstadoLuna } from "@/components/luna/Esfera";
import Onda from "@/components/luna/Onda";
import { criarReconhecimento, falar, frasesCompletas, textoOuvido, type Reconhecimento } from "./voz";

interface Mensagem {
  eu: boolean;
  texto: string;
}

const SUGESTOES = ["O que eu como hoje no almoço?", "Não tenho frango em casa. O que uso no lugar?", "Quanta água devo beber por dia?"];
const TITULO: Record<EstadoLuna, string> = { parada: "Toque para conversar", ouvindo: "Estou ouvindo", pensando: "Só um instante", falando: "Luna está respondendo" };

export default function Conversa({ nome, anteriores }: { nome?: string; anteriores: Mensagem[] }) {
  const [mensagens, setMensagens] = useState(anteriores);
  const [aberta, setAberta] = useState(false);
  const [estado, setEstado] = useState<EstadoLuna>("parada");
  const [parcial, setParcial] = useState("");
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const [som, setSom] = useState(true);

  const nivel = useRef(0);
  const somRef = useRef(true);
  const porVoz = useRef(false);
  const rec = useRef<Reconhecimento | null>(null);
  const pedido = useRef<AbortController | null>(null);
  const filaFala = useRef(0);
  const falas = useRef<SpeechSynthesisUtterance[]>([]); // o Chrome descarta falas sem referência
  const vez = useRef(0); // invalida retornos de uma conversa interrompida
  const campo = useRef<HTMLInputElement>(null);
  const fim = useRef<HTMLDivElement>(null);

  // Os pulsos da fala perdem força aos poucos
  useEffect(() => {
    const t = setInterval(() => (nivel.current *= 0.82), 60);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    void fim.current?.scrollIntoView({ block: "end" }); // em navegadores novos devolve uma Promise
  }, [mensagens, parcial, estado, aberta]);

  const interromper = useCallback(() => {
    vez.current++;
    pedido.current?.abort();
    pedido.current = null;
    const r = rec.current;
    rec.current = null;
    r?.abort();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    filaFala.current = 0;
    falas.current = [];
    nivel.current = 0;
    setParcial("");
  }, []);
  useEffect(() => interromper, [interromper]);

  const digitar = useCallback((motivo: string) => {
    porVoz.current = false;
    setEstado("parada");
    setAberta(true);
    setAviso(motivo);
    campo.current?.focus();
  }, []);

  async function enviar(conteudo: string) {
    const msg = conteudo.trim();
    if (!msg) return;
    interromper();
    const minhaVez = vez.current;
    const vale = () => vez.current === minhaVez;
    setAberta(true);
    setAviso(null);
    setTexto("");
    setEstado("pensando");
    setMensagens((m) => [...m, { eu: true, texto: msg }]);

    const comVoz = () => porVoz.current && somRef.current && "speechSynthesis" in window;
    let chegou = false; // a resposta inteira já chegou?
    const encerrar = () => {
      if (!vale() || !chegou || filaFala.current > 0) return;
      setEstado("parada");
      if (porVoz.current) ouvir(); // conversa contínua: depois de falar, a Luna volta a ouvir
    };
    const dizer = (frase: string) => {
      if (!comVoz() || !frase) return;
      filaFala.current++;
      falas.current.push(
        falar(
          frase,
          () => (nivel.current = 0.6 + Math.random() * 0.4),
          () => {
            if (!vale()) return;
            filaFala.current--;
            encerrar();
          },
        ),
      );
    };

    const ctl = new AbortController();
    pedido.current = ctl;
    try {
      const r = await fetch("/api/luna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensagem: msg.slice(0, 800) }),
        signal: ctl.signal,
      });
      if (!r.ok || !r.body) {
        const j = (await r.json().catch(() => null)) as { erro?: string } | null;
        throw new Error(j?.erro ?? "");
      }
      const leitor = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let completo = "";
      let aFalar = "";
      for (;;) {
        const { done, value } = await leitor.read();
        if (!vale()) return;
        if (done) break;
        if (!completo) {
          setEstado("falando");
          setMensagens((m) => [...m, { eu: false, texto: "" }]);
        }
        completo += value;
        aFalar += value;
        nivel.current = Math.max(nivel.current, 0.45);
        const atual = completo;
        setMensagens((m) => [...m.slice(0, -1), { eu: false, texto: atual }]);
        const { frases, resto } = frasesCompletas(aFalar);
        aFalar = resto;
        frases.forEach(dizer);
      }
      chegou = true;
      dizer(aFalar.trim());
      encerrar();
    } catch (e) {
      if (!vale()) return;
      interromper();
      const doServidor = e instanceof Error && e.message && !(e instanceof TypeError) && e.message !== "network error";
      digitar(doServidor ? (e as Error).message : "Não consegui responder agora. Verifique sua conexão e tente de novo.");
    }
  }

  function ouvir() {
    const r = criarReconhecimento();
    if (!r) return digitar("Este navegador não tem conversa por voz. Escreva aqui que eu respondo.");
    interromper();
    const minhaVez = vez.current;
    rec.current = r;
    porVoz.current = true;
    setAviso(null);
    let ouvido = "";
    let falha = "";
    r.onresult = (e) => {
      ouvido = textoOuvido(e);
      nivel.current = 0.6 + Math.random() * 0.4;
      setParcial(ouvido);
    };
    r.onerror = (e) => (falha = e.error);
    r.onend = () => {
      if (vez.current !== minhaVez) return;
      rec.current = null;
      if (ouvido) return void enviar(ouvido);
      if (falha === "not-allowed" || falha === "service-not-allowed") return digitar("O microfone está bloqueado neste navegador. Libere nas permissões do site ou escreva aqui.");
      if (falha === "audio-capture") return digitar("Não encontrei um microfone. Escreva aqui que eu respondo.");
      if (falha === "network") return digitar("A transcrição de voz está sem conexão. Escreva aqui que eu respondo.");
      setEstado("parada");
      setAviso("Não ouvi nada. Toque na esfera quando quiser falar.");
    };
    try {
      r.start();
      setAberta(true);
      setEstado("ouvindo");
    } catch {
      digitar("Não consegui abrir o microfone. Escreva aqui que eu respondo.");
    }
  }

  /** Toque no centro: começa a ouvir, envia o que ouviu ou interrompe a resposta. */
  function tocar() {
    if (estado === "ouvindo") return rec.current?.stop();
    if (estado === "pensando" || estado === "falando") {
      interromper();
      porVoz.current = false;
      return setEstado("parada");
    }
    // O iPhone só libera a voz se ela for usada dentro do toque.
    if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    ouvir();
  }

  function alternarSom() {
    const novo = !som;
    setSom(novo);
    somRef.current = novo;
    // Ao calar, o fim de cada fala na fila encerra a vez da Luna normalmente.
    if (!novo && "speechSynthesis" in window) speechSynthesis.cancel();
  }

  const ocupada = estado === "pensando" || estado === "falando";
  const rotuloToque = estado === "ouvindo" ? "Enviar o que eu disse" : ocupada ? "Interromper a Luna" : "Conversar com a Luna";

  return (
    <main className="luna-tela fixed inset-0 z-50 flex flex-col overflow-hidden font-[family-name:var(--font-inter)] text-white">
      <header className="mx-auto flex w-full max-w-3xl flex-none items-center justify-between px-5 pt-5">
        <Link href="/app" aria-label="Voltar para o meu plano" className="nx-botao-vidro h-11 w-11">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <p className="text-sm font-semibold tracking-wide">Luna</p>
        <button onClick={alternarSom} aria-label={som ? "Desligar a voz da Luna" : "Ligar a voz da Luna"} aria-pressed={som} className="nx-botao-vidro h-11 w-11">
          {som ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
        </button>
      </header>

      <div className={`mx-auto flex w-full max-w-3xl flex-col items-center px-5 ${aberta ? "flex-none pt-3" : "min-h-0 flex-1 justify-center"}`}>
        <button onClick={tocar} aria-label={rotuloToque} className={`luna-palco relative flex-none ${aberta ? "conversa" : ""}`}>
          <Esfera estado={estado} nivel={nivel} className="h-full w-full" />
        </button>
        <h1 className={`text-center font-semibold tracking-tight ${aberta ? "mt-3 text-base" : "mt-6 text-2xl sm:text-3xl"}`} aria-live="polite">
          {aberta ? TITULO[estado] : nome ? `Olá, ${nome}. Eu sou a Luna.` : "Olá, eu sou a Luna."}
        </h1>
        {!aberta && <p className="mt-2 max-w-xs text-center text-sm leading-relaxed text-zinc-400">Toque na esfera e fale comigo sobre o seu plano, trocas e preparo.</p>}
        <Onda estado={estado} nivel={nivel} className={`w-full max-w-md ${aberta ? "h-12" : "h-10 flex-none sm:h-20"}`} />
      </div>

      {aberta && (
        <div className="luna-mensagens min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-3 px-5 py-6 text-[0.95rem] leading-relaxed">
            {mensagens.map((m, i) => (
              <p
                key={i}
                className={
                  m.eu
                    ? "ml-auto max-w-[82%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[#00f56e] px-4 py-2.5 font-medium text-[#02140a]"
                    : "max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.06] px-4 py-2.5 text-zinc-100"
                }
              >
                {m.texto}
              </p>
            ))}
            {parcial && <p className="ml-auto max-w-[82%] rounded-2xl rounded-br-md border border-dashed border-[#00f56e]/60 px-4 py-2.5 text-[#b8ffd4]">{parcial}</p>}
            {!mensagens.length && !parcial && (
              <div className="flex flex-wrap justify-center gap-2">
                {SUGESTOES.map((s) => (
                  <button key={s} onClick={() => enviar(s)} className="nx-botao-vidro px-4 py-2 text-sm">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={fim} />
          </div>
        </div>
      )}

      <footer className="mx-auto w-full max-w-2xl flex-none px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {aviso && (
          <p role="status" className="mb-3 text-center text-sm text-amber-100">
            {aviso}
          </p>
        )}
        {!aberta && (
          <div className="relative z-0 mb-9 mt-7 flex justify-center">
            <button onClick={tocar} aria-label={rotuloToque} className="luna-mic">
              <Mic className="h-6 w-6" aria-hidden />
            </button>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ocupada || !texto.trim()) return;
            porVoz.current = false;
            void enviar(texto);
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={campo}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={800}
            aria-label="Mensagem para a Luna"
            placeholder="Ou escreva para a Luna"
            className="nx-campo min-w-0 flex-1 !rounded-full !py-3 text-base"
          />
          {texto.trim() && !ocupada ? (
            <button type="submit" aria-label="Enviar" className="luna-mic !h-12 !w-12 before:hidden after:hidden">
              <ArrowUp className="h-5 w-5" aria-hidden />
            </button>
          ) : (
            aberta && (
              <button type="button" onClick={tocar} aria-label={rotuloToque} data-ativo={estado !== "parada"} className="luna-mic !h-12 !w-12 before:!inset-[-0.35rem] after:hidden">
                {ocupada ? <Square className="h-4 w-4 fill-current" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
              </button>
            )
          )}
        </form>
        <p className="mt-3 text-center text-[11px] leading-snug text-zinc-500">
          A Luna é uma IA e não substitui nutricionista ou médico. Sua voz é transcrita pelo navegador; a NutriX guarda só o texto.
        </p>
      </footer>
    </main>
  );
}
