"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import type { Qualidade } from "./cena/Cena";

// O 3D fica num pacote separado, baixado só depois que o texto e os botões já estão na tela.
const Cena = dynamic(() => import("./cena/Cena"), { ssr: false });

class SeFalhar extends Component<{ children: ReactNode; aoFalhar: () => void }, { erro: boolean }> {
  state = { erro: false };
  static getDerivedStateFromError() {
    return { erro: true };
  }
  componentDidCatch() {
    this.props.aoFalhar();
  }
  render() {
    return this.state.erro ? null : this.props.children;
  }
}

interface Modo {
  parado: boolean;
  qualidade: Qualidade;
  fixa: boolean;
}

function escolher(): Modo | null {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return null;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return null;
  const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pedida = new URLSearchParams(window.location.search).get("q3d");
  if (pedida === "alta" || pedida === "media" || pedida === "baixa") return { parado, qualidade: pedida, fixa: true };
  const toque = window.matchMedia("(pointer: coarse)").matches;
  const fraco = (nav.hardwareConcurrency ?? 4) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return { parado, fixa: false, qualidade: toque ? (fraco ? "baixa" : "media") : fraco ? "media" : "alta" };
}

export default function Palco3D() {
  const [modo, setModo] = useState<Modo | null>(null);
  useEffect(() => {
    const raiz = document.documentElement;
    const comecar = () => {
      const m = escolher();
      raiz.dataset.cena3d = m ? "sim" : "nao";
      setModo(m);
    };
    const id = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(comecar, { timeout: 1200 }) : window.setTimeout(comecar, 300);
    return () => {
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(id as number);
      else clearTimeout(id as number);
      delete raiz.dataset.cena3d;
    };
  }, []);
  if (!modo) return null;
  const falhou = () => {
    document.documentElement.dataset.cena3d = "nao";
    setModo(null);
  };
  return (
    <SeFalhar aoFalhar={falhou}>
      <Cena parado={modo.parado} inicial={modo.qualidade} fixa={modo.fixa} />
    </SeFalhar>
  );
}
