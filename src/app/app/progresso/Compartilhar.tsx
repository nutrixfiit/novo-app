"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ImageIcon, Loader2, Share2, Sparkles } from "lucide-react";
import type { Cartao } from "@/components/cartao/desenho";
import { textos, type Atleta, type Campo, type Estilo, type Resumo } from "@/lib/cartao/resumo";

const ESTILOS: { id: Estilo; nome: string; nota: string }[] = [
  { id: "corrida", nome: "Corrida", nota: "cada barra é uma semana" },
  { id: "metal", nome: "Escultura", nota: "a forma nasce das suas semanas" },
  { id: "galaxia", nome: "Galáxia", nota: "seus dias em partículas de luz" },
];

const PREVIA = { w: 540, h: 960 };

export default function Compartilhar({ resumo, atletaInicial }: { resumo: Resumo; atletaInicial: Atleta }) {
  const [estilo, setEstilo] = useState<Estilo>("corrida");
  const [atleta, setAtleta] = useState<Atleta>(atletaInicial);
  // Peso e cintura são dados sensíveis: começam sempre desligados.
  const [mostrar, setMostrar] = useState<Record<Campo, boolean>>({ dias: true, semanas: true, plano: true, peso: false, cintura: false });
  const [visivel, setVisivel] = useState(false);
  // O cartão fica no estado (e não numa ref) para a prévia recomeçar sempre que ele troca.
  const [cartao, setCartao] = useState<Cartao | null>(null);
  const [falhou, setFalhou] = useState(false);
  const estado = falhou ? "erro" : cartao ? "pronto" : "carregando";
  const [progresso, setProgresso] = useState<number | null>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const caixa = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const gravando = useRef<AbortController | null>(null);

  const t = useMemo(() => textos(estilo, resumo, mostrar), [estilo, resumo, mostrar]);
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setVisivel(!!e?.isIntersecting), { rootMargin: "200px" });
    if (caixa.current) o.observe(caixa.current);
    return () => o.disconnect();
  }, []);

  // Cena 3D: só carrega quando a pessoa chega perto da seção.
  const [jaVisto, setJaVisto] = useState(false);
  useEffect(() => {
    if (visivel) setJaVisto(true);
  }, [visivel]);
  useEffect(() => {
    if (!jaVisto || !tela.current) return;
    let vivo = true;
    let meu: Cartao | null = null;
    const canvas = tela.current;
    setCartao(null);
    setFalhou(false);
    import("@/components/cartao/desenho")
      .then(({ Cartao }) => Cartao.criar(canvas, { estilo, atleta, adesoes: resumo.adesoes, textos: tRef.current }))
      .then((c) => {
        if (!vivo) return c.soltar();
        meu = c;
        c.textos = tRef.current;
        c.desenhar(5, true);
        setCartao(c);
      })
      .catch((e) => {
        console.error("cartão", e);
        if (vivo) setFalhou(true);
      });
    return () => {
      vivo = false;
      gravando.current?.abort();
      if (meu) meu.soltar();
    };
  }, [jaVisto, estilo, atleta, resumo.adesoes]);

  // Prévia animada, a 30 quadros por segundo, só enquanto está na tela.
  useEffect(() => {
    if (!cartao || !visivel || progresso != null) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = cartao;
    c.textos = t;
    if (parado) return c.desenhar(5, true);
    const t0 = performance.now();
    let ultimo = -1;
    let id = requestAnimationFrame(function passo(agora) {
      const q = Math.floor(((agora - t0) / 1000) * 30);
      if (q !== ultimo) {
        ultimo = q;
        c.desenhar((2.4 + q / 30) % 8);
      }
      id = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(id);
  }, [cartao, visivel, progresso, t]);

  function mudar(f: () => void) {
    setArquivo(null);
    setAviso(null);
    f();
  }

  async function criar(tipo: "video" | "imagem") {
    const c = cartao;
    if (!c || progresso != null) return;
    setAviso(null);
    setArquivo(null);
    setProgresso(0);
    const controle = (gravando.current = new AbortController());
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { gerarImagem, gerarVideo } = await import("@/components/cartao/exportar");
      c.textos = tRef.current;
      let f: File | null = null;
      if (tipo === "video") {
        f = await gerarVideo(c, (p) => setProgresso(p), controle.signal).catch((e) => {
          if (controle.signal.aborted) throw e;
          console.error("cartão: vídeo", e);
          return null;
        });
        if (!f) setAviso("Este navegador não consegue gravar o vídeo, então preparamos a imagem.");
      }
      f ??= await gerarImagem(c);
      setArquivo(f);
    } catch (e) {
      if (!controle.signal.aborted) {
        console.error("cartão", e);
        setAviso("Não foi possível criar o cartão agora. Tente de novo.");
      }
    } finally {
      setProgresso(null);
    }
  }

  async function enviar() {
    if (!arquivo) return;
    try {
      await navigator.share({ files: [arquivo] });
    } catch (e) {
      if ((e as Error).name === "AbortError") return; // a pessoa fechou o menu
      const { baixar } = await import("@/components/cartao/exportar");
      baixar(arquivo);
      setAviso("O menu do celular não abriu, então baixamos o arquivo. É só escolher ele no Instagram.");
    }
  }

  const campos: { id: Campo; nome: string; tem: boolean; fixo?: boolean }[] = [
    { id: "dias", nome: "Dias", tem: true, fixo: estilo === "galaxia" },
    { id: "semanas", nome: "Semanas", tem: true, fixo: estilo === "metal" || (estilo === "corrida" && !(mostrar.plano && resumo.adesaoPct != null)) },
    { id: "plano", nome: "% do plano", tem: resumo.adesaoPct != null },
    { id: "peso", nome: "Peso", tem: resumo.variacaoPesoKg != null },
    { id: "cintura", nome: "Cintura", tem: resumo.variacaoCinturaCm != null },
  ];
  const ocupado = progresso != null;
  const menu = arquivo != null && !!navigator.canShare?.({ files: [arquivo] });

  return (
    <section id="compartilhar" className="scroll-mt-24 border-t border-white/5">
      <div ref={caixa} className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-nx-verde">Sua conquista</p>
          <h2 className="mt-3 font-[family-name:var(--font-inter)] text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            <span className="nx-texto-prata">Seu esforço merece</span> <span className="nx-texto-luz">ser compartilhado.</span>
          </h2>
          <p className="mt-4 max-w-lg leading-relaxed text-zinc-400">Um vídeo de 8 segundos, no tamanho do story, criado com as suas semanas. Escolha o estilo e o que aparece.</p>

          <div className="mt-7 grid grid-cols-3 gap-2" role="group" aria-label="Estilo do cartão">
            {ESTILOS.map((e) => (
              <button
                key={e.id}
                type="button"
                disabled={ocupado}
                aria-pressed={estilo === e.id}
                onClick={() => estilo !== e.id && mudar(() => (setCartao(null), setEstilo(e.id)))}
                className={`rounded-2xl border p-3 text-left transition disabled:opacity-50 ${estilo === e.id ? "border-nx-verde/60 bg-nx-verde/10" : "border-white/10 bg-white/[0.03] hover:border-white/25"}`}
              >
                <span className="block text-sm font-semibold text-white">{e.nome}</span>
                <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{e.nota}</span>
              </button>
            ))}
          </div>

          {estilo === "corrida" && (
            <div className="mt-5 flex items-center gap-2" role="group" aria-label="Quem corre no cartão">
              <span className="mr-1 text-sm text-zinc-400">Quem corre</span>
              {(["f", "m"] as const).map((a) => (
                <Ficha key={a} ligado={atleta === a} disabled={ocupado} onClick={() => atleta !== a && mudar(() => (setCartao(null), setAtleta(a)))}>
                  {a === "f" ? "Mulher" : "Homem"}
                </Ficha>
              ))}
            </div>
          )}

          <div className="mt-5">
            <p className="text-sm text-zinc-400">O que aparece</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {campos
                .filter((c) => c.tem)
                .map((c) => (
                  <Ficha
                    key={c.id}
                    ligado={c.fixo || mostrar[c.id]}
                    disabled={ocupado || c.fixo}
                    onClick={() => mudar(() => setMostrar((m) => ({ ...m, [c.id]: !m[c.id] })))}
                  >
                    {c.nome}
                  </Ficha>
                ))}
            </div>
            <p className="mt-2 text-xs text-zinc-500">Peso e cintura só entram se você ligar. Suas fotos nunca entram.</p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3" aria-live="polite">
            {ocupado ? (
              <div className="w-full max-w-sm">
                <p className="flex items-center gap-2 text-sm text-zinc-300">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Criando o seu cartão… {Math.round(progresso * 100)}%
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-nx-verde to-nx-ciano" style={{ width: `${progresso * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-zinc-500">Deixe esta tela aberta até terminar.</p>
              </div>
            ) : arquivo ? (
              <>
                {menu && (
                  <button type="button" onClick={enviar} className="nx-botao inline-flex items-center gap-2 px-6 py-3">
                    <Share2 className="h-4 w-4" aria-hidden /> Compartilhar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => import("@/components/cartao/exportar").then((m) => m.baixar(arquivo))}
                  className={`${menu ? "nx-botao-vidro" : "nx-botao"} inline-flex items-center gap-2 px-6 py-3`}
                >
                  <Download className="h-4 w-4" aria-hidden /> Baixar
                </button>
                <p className="w-full text-xs text-zinc-500">
                  {menu ? "No menu que abrir, toque em Instagram e escolha Story." : "Baixe, abra o Instagram no celular e escolha o arquivo no Story."}
                </p>
              </>
            ) : (
              <>
                <button type="button" disabled={estado !== "pronto"} onClick={() => criar("video")} className="nx-botao inline-flex items-center gap-2 px-6 py-3">
                  <Sparkles className="h-4 w-4" aria-hidden /> Criar meu vídeo
                </button>
                <button type="button" disabled={estado !== "pronto"} onClick={() => criar("imagem")} className="nx-botao-vidro inline-flex items-center gap-2 px-6 py-3 disabled:opacity-50">
                  <ImageIcon className="h-4 w-4" aria-hidden /> Só a imagem
                </button>
                <p className="w-full text-xs text-zinc-500">Tudo é criado no seu aparelho. Nada é publicado sem você.</p>
              </>
            )}
            {aviso && <p className="w-full text-sm text-amber-200/90">{aviso}</p>}
          </div>
        </div>

        <div className="order-first mx-auto w-full max-w-[17rem] sm:max-w-[20rem] lg:order-none">
          <div className="nx-borda relative aspect-[9/16] overflow-hidden rounded-[2rem] bg-nx-noite">
            <canvas
              key={`${estilo}-${atleta}`}
              ref={tela}
              width={PREVIA.w}
              height={PREVIA.h}
              role="img"
              aria-label={`Prévia do cartão: ${t.numero} ${t.frase} ${t.detalhes.map((d) => d.join(" ")).join(", ")}`}
              className={`h-full w-full transition-opacity duration-700 ${estado === "pronto" ? "opacity-100" : "opacity-0"}`}
            />
            {estado !== "pronto" && (
              <p className="absolute inset-0 flex items-center justify-center px-8 text-center text-sm text-zinc-400">
                {estado === "erro" ? "Este navegador não conseguiu abrir a animação. Tente atualizar o navegador ou usar outro." : <Loader2 className="h-6 w-6 animate-spin" aria-label="Carregando a prévia" />}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Ficha({ ligado, ...p }: { ligado: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={ligado}
      {...p}
      className={`rounded-full border px-4 py-1.5 text-sm transition disabled:cursor-default ${ligado ? "border-nx-verde/60 bg-nx-verde/10 text-white" : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25"}`}
    />
  );
}
