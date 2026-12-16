"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Plus, X } from "lucide-react";
import {
  ALERGIAS,
  CARBOIDRATOS,
  CONDICOES,
  CONDICOES_ALERTA,
  DIAS_SEMANA,
  FRUTAS,
  NIVEIS_ATIVIDADE,
  OBJETIVOS,
  PROTEINAS,
  VEGETAIS,
  type RespostasQuestionario,
} from "@/lib/questionario/esquema";
import { enviarQuestionario } from "./actions";

type R = RespostasQuestionario;

const INICIAL: R = {
  nome: "",
  idade: "" as unknown as number,
  sexo: undefined as unknown as R["sexo"],
  pesoKg: "" as unknown as number,
  alturaCm: "" as unknown as number,
  percentualGordura: "",
  medidas: { cinturaCm: "", quadrilCm: "", abdomenCm: "", bracoCm: "", coxaCm: "" },
  objetivo: "" as R["objetivo"],
  pesoDesejadoKg: "",
  nivelAtividade: "" as R["nivelAtividade"],
  exercicios: "",
  refeicoesPorDia: 4,
  acorda: "07:00",
  dorme: "23:00",
  horariosRefeicoes: "",
  turno: "dia",
  horariosFixos: "fixos",
  preparo: "basico",
  tempoPreparo: "15_30",
  comeFora: "as_vezes",
  refeicoesFora: [],
  orcamento: "medio",
  aguaLitrosDia: "",
  favoritos: [],
  querComerMais: [],
  proteinas: [],
  carboidratos: [],
  frutas: [],
  vegetais: [],
  naoGosta: [],
  naoConsegue: [],
  intoleranciaLactose: false,
  alergias: [],
  outrasAlergias: [],
  estiloAlimentar: "onivoro",
  condicoes: [],
  medicamentos: "",
  orientacaoProfissional: "",
  usaWhey: false,
  gostaWhey: false,
  saborWhey: "",
  usaCreatina: false,
  outrosSuplementos: "",
  querRefeicaoLivre: false,
  diaRefeicaoLivre: null,
  refeicaoLivreQual: null,
  confirmaVeracidade: false as unknown as true,
};

const ETAPAS = [
  { id: "voce", titulo: "Sobre você" },
  { id: "objetivo", titulo: "Objetivo e atividade" },
  { id: "rotina", titulo: "Sua rotina" },
  { id: "preferencias", titulo: "O que você gosta" },
  { id: "rejeitados", titulo: "O que você não come" },
  { id: "saude", titulo: "Restrições e saúde" },
  { id: "suplementos", titulo: "Suplementos" },
  { id: "livre", titulo: "Refeição livre" },
  { id: "revisao", titulo: "Revisão" },
] as const;

/** Campos de cada etapa, para levar o usuário à etapa certa quando o servidor apontar um erro. */
const CAMPOS_ETAPA: Record<string, number> = {
  nome: 0, idade: 0, sexo: 0, pesoKg: 0, alturaCm: 0, percentualGordura: 0, medidas: 0,
  objetivo: 1, pesoDesejadoKg: 1, nivelAtividade: 1, exercicios: 1,
  refeicoesPorDia: 2, acorda: 2, dorme: 2, horariosRefeicoes: 2, turno: 2, horariosFixos: 2, preparo: 2,
  tempoPreparo: 2, comeFora: 2, refeicoesFora: 2, orcamento: 2, aguaLitrosDia: 2,
  favoritos: 3, querComerMais: 3, proteinas: 3, carboidratos: 3, frutas: 3, vegetais: 3,
  naoGosta: 4, naoConsegue: 4,
  intoleranciaLactose: 5, alergias: 5, outrasAlergias: 5, estiloAlimentar: 5, condicoes: 5, medicamentos: 5, orientacaoProfissional: 5,
  usaWhey: 6, gostaWhey: 6, saborWhey: 6, usaCreatina: 6, outrosSuplementos: 6,
  querRefeicaoLivre: 7, diaRefeicaoLivre: 7, refeicaoLivreQual: 7,
  confirmaVeracidade: 8,
};

/* ---------------------------------------------------------------- */
/* Componentes de campo                                              */
/* ---------------------------------------------------------------- */

function Rotulo({ children, dica }: { children: React.ReactNode; dica?: string }) {
  return (
    <div className="mb-2">
      <p className="font-medium text-white">{children}</p>
      {dica && <p className="mt-0.5 text-sm text-zinc-500">{dica}</p>}
    </div>
  );
}

function Erro({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1.5 text-sm text-red-600">{msg}</p> : null;
}

function Entrada(props: React.InputHTMLAttributes<HTMLInputElement> & { sufixo?: string }) {
  const { sufixo, className, ...resto } = props;
  return (
    <div className="relative">
      <input
        {...resto}
        className={`nx-campo ${sufixo ? "pr-14" : ""} ${className ?? ""}`}
      />
      {sufixo && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-zinc-400">{sufixo}</span>}
    </div>
  );
}

function Opcoes<T extends string | number>({
  opcoes,
  valor,
  onChange,
  colunas = 2,
}: {
  opcoes: readonly { valor: T; nome: string; desc?: string }[];
  valor: T | null | undefined;
  onChange: (v: T) => void;
  colunas?: 1 | 2 | 3 | 4;
}) {
  const grid = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" }[colunas];
  return (
    <div className={`grid gap-2 ${grid}`} role="radiogroup">
      {opcoes.map((o) => {
        const ativo = valor === o.valor;
        return (
          <button
            key={String(o.valor)}
            type="button"
            role="radio"
            aria-checked={ativo}
            onClick={() => onChange(o.valor)}
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
              ativo ? "border-nx-verde/60 bg-nx-verde/[0.07] ring-4 ring-nx-verde/10 shadow-[0_0_30px_-12px_rgba(43,214,123,0.8)]" : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]"
            }`}
          >
            <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full border ${ativo ? "border-nx-verde bg-nx-verde shadow-[0_0_10px_#2bd67b]" : "border-white/25"}`}>
              {ativo && <Check className="h-3 w-3 text-zinc-950" />}
            </span>
            <span>
              <span className="block font-medium text-white">{o.nome}</span>
              {o.desc && <span className="mt-0.5 block text-sm text-zinc-500">{o.desc}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Chips({ opcoes, valor, onChange }: { opcoes: readonly string[]; valor: string[]; onChange: (v: string[]) => void }) {
  const extras = valor.filter((v) => !opcoes.includes(v));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => {
          const ativo = valor.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={ativo}
              onClick={() => onChange(ativo ? valor.filter((v) => v !== o) : [...valor, o])}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                ativo ? "border-white bg-white text-zinc-950 shadow-[0_0_24px_-6px_rgba(56,189,248,0.7)]" : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      <Tags valor={extras} onChange={(novos) => onChange([...valor.filter((v) => opcoes.includes(v)), ...novos])} placeholder="Outro? Digite e aperte Enter" />
    </div>
  );
}

function Tags({ valor, onChange, placeholder, tom = "verde" }: { valor: string[]; onChange: (v: string[]) => void; placeholder: string; tom?: "verde" | "vermelho" }) {
  const [texto, setTexto] = useState("");
  const adicionar = () => {
    const novos = texto
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t && !valor.some((v) => v.toLowerCase() === t.toLowerCase()));
    if (novos.length) onChange([...valor, ...novos]);
    setTexto("");
  };
  const cor = tom === "vermelho" ? "bg-red-500/10 text-red-200 border-red-400/30" : "bg-nx-verde/10 text-zinc-100 border-nx-verde/30";
  return (
    <div>
      <div className="flex gap-2">
        <Entrada
          value={texto}
          placeholder={placeholder}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              adicionar();
            }
          }}
        />
        <button type="button" onClick={adicionar} className="flex-none rounded-xl border border-white/10 bg-white/[0.04] px-4 text-zinc-300 transition hover:bg-white/10 hover:text-white" aria-label="Adicionar">
          <Plus className="h-5 w-5" />
        </button>
      </div>
      {valor.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {valor.map((v) => (
            <span key={v} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${cor}`}>
              {v}
              <button type="button" onClick={() => onChange(valor.filter((x) => x !== v))} aria-label={`Remover ${v}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function SimNao({ valor, onChange }: { valor: boolean; onChange: (v: boolean) => void }) {
  return (
    <Opcoes
      colunas={2}
      opcoes={[
        { valor: "sim", nome: "Sim" },
        { valor: "nao", nome: "Não" },
      ]}
      valor={valor ? "sim" : "nao"}
      onChange={(v) => onChange(v === "sim")}
    />
  );
}

function Bloco({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2">{children}</div>;
}

/** Tela de carregamento enquanto o plano é montado (alguns segundos). */
function Montando() {
  const passos = ["Calculando suas metas", "Escolhendo os alimentos que você gosta", "Conferindo cada grama na tabela TACO", "Montando os 7 dias"];
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-nx-tinta/85 px-6 backdrop-blur-xl" role="status" aria-live="polite">
      <div className="relative flex flex-col items-center text-center">
        <div className="relative h-44 w-44">
          <div className="nx-orbita gira absolute inset-0" />
          <div className="nx-orbita gira lenta absolute inset-6" />
          <div className="absolute inset-12 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.5),rgba(43,214,123,0.25),transparent)] blur-md" />
          <div className="absolute inset-[4.2rem] rounded-full bg-white shadow-[0_0_40px_10px_rgba(56,189,248,0.5)]" />
        </div>
        <p className="mt-8 font-[family-name:var(--font-inter)] text-2xl font-bold tracking-[-0.02em]">
          <span className="nx-texto-luz">Montando seu plano</span>
        </p>
        <ul className="mt-6 space-y-2 text-sm text-zinc-400">
          {passos.map((t, i) => (
            <li key={t} className="nx-entra flex items-center justify-center gap-2" style={{ "--atraso": `${i * 1200}ms` } as React.CSSProperties}>
              <span className="nx-ponto" /> {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Formulário                                                        */
/* ---------------------------------------------------------------- */

export default function Formulario({ nomeInicial = "" }: { nomeInicial?: string }) {
  const router = useRouter();
  const [r, setR] = useState<R>({ ...INICIAL, nome: nomeInicial });
  const [etapa, setEtapa] = useState(0);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [enviando, iniciar] = useTransition();

  const set = <K extends keyof R>(k: K, v: R[K]) => {
    setR((a) => ({ ...a, [k]: v }));
    setErros((e) => {
      const { [k as string]: _, ...resto } = e;
      return resto;
    });
  };
  const setMedida = (k: keyof NonNullable<R["medidas"]>, v: string) => setR((a) => ({ ...a, medidas: { ...a.medidas, [k]: v } }));

  const alertaSaude = useMemo(() => (r.condicoes ?? []).some((c) => CONDICOES_ALERTA.includes(c)), [r.condicoes]);

  function validarEtapa(i: number): Record<string, string> {
    const e: Record<string, string> = {};
    const num = (v: unknown) => (v === "" || v === undefined || v === null ? NaN : Number(v));
    if (i === 0) {
      if (!r.nome || r.nome.trim().length < 2) e.nome = "Informe seu nome";
      const idade = num(r.idade);
      if (!(idade >= 18 && idade <= 100)) e.idade = "A NutriX é para maiores de 18 anos (até 100)";
      if (!r.sexo) e.sexo = "Escolha uma opção";
      const peso = num(r.pesoKg);
      if (!(peso >= 30 && peso <= 300)) e.pesoKg = "Peso entre 30 e 300 kg";
      const alt = num(r.alturaCm);
      if (!(alt >= 120 && alt <= 230)) e.alturaCm = "Altura entre 120 e 230 cm";
    }
    if (i === 1) {
      if (!r.objetivo) e.objetivo = "Escolha seu objetivo";
      if (!r.nivelAtividade) e.nivelAtividade = "Escolha seu nível de atividade";
    }
    if (i === 2) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.acorda ?? "")) e.acorda = "Informe o horário";
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.dorme ?? "")) e.dorme = "Informe o horário";
    }
    if (i === 7 && r.querRefeicaoLivre && !r.diaRefeicaoLivre) e.diaRefeicaoLivre = "Escolha o dia da refeição livre";
    if (i === 8 && r.confirmaVeracidade !== true) e.confirmaVeracidade = "Confirme que as informações estão corretas";
    return e;
  }

  function avancar() {
    const e = validarEtapa(etapa);
    setErros(e);
    if (Object.keys(e).length) return;
    setEtapa((x) => Math.min(x + 1, ETAPAS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function enviar() {
    const e = validarEtapa(etapa);
    setErros(e);
    if (Object.keys(e).length) return;
    iniciar(async () => {
      const res = await enviarQuestionario(r);
      if (res.ok) {
        router.push(res.plano ? "/app?questionario=ok" : "/app?questionario=erro");
        return;
      }
      setErros(res.erros);
      const primeira = Object.keys(res.erros).find((k) => k !== "_geral");
      if (primeira) setEtapa(CAMPOS_ETAPA[primeira.split(".")[0]!] ?? etapa);
    });
  }

  const pct = Math.round(((etapa + 1) / ETAPAS.length) * 100);

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progresso */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-zinc-200">
            Etapa {etapa + 1} de {ETAPAS.length}
          </span>
          <span className="text-zinc-500">{ETAPAS[etapa]!.titulo}</span>
        </div>
        <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${ETAPAS.length}, minmax(0, 1fr))` }}>
          {ETAPAS.map((e, i) => (
            <div key={e.id} className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div className={`h-full rounded-full transition-all duration-700 ease-out ${i <= etapa ? "nx-progresso w-full" : "w-0"}`} />
            </div>
          ))}
        </div>
        <span className="sr-only">{pct}% concluído</span>
      </div>

      <div className="nx-borda nx-vidro-forte rounded-[2rem] p-6 sm:p-10">
        <h2 key={`t${etapa}`} className="nx-entra font-[family-name:var(--font-inter)] text-2xl font-bold tracking-[-0.03em] sm:text-4xl">
          <span className="nx-texto-prata">{ETAPAS[etapa]!.titulo}</span>
        </h2>

        <div key={etapa} className="nx-entra mt-8 space-y-8" style={{ "--atraso": "120ms" } as React.CSSProperties}>
          {etapa === 0 && (
            <>
              <Bloco>
                <Rotulo>Como você quer ser chamado(a)?</Rotulo>
                <Entrada value={r.nome} onChange={(e) => set("nome", e.target.value)} placeholder="Seu nome" autoComplete="given-name" />
                <Erro msg={erros.nome} />
              </Bloco>
              <div className="grid gap-6 sm:grid-cols-3">
                <Bloco>
                  <Rotulo>Idade</Rotulo>
                  <Entrada type="number" inputMode="numeric" value={String(r.idade ?? "")} onChange={(e) => set("idade", e.target.value as unknown as number)} sufixo="anos" />
                  <Erro msg={erros.idade} />
                </Bloco>
                <Bloco>
                  <Rotulo>Peso atual</Rotulo>
                  <Entrada type="number" inputMode="decimal" step="0.1" value={String(r.pesoKg ?? "")} onChange={(e) => set("pesoKg", e.target.value as unknown as number)} sufixo="kg" />
                  <Erro msg={erros.pesoKg} />
                </Bloco>
                <Bloco>
                  <Rotulo>Altura</Rotulo>
                  <Entrada type="number" inputMode="numeric" value={String(r.alturaCm ?? "")} onChange={(e) => set("alturaCm", e.target.value as unknown as number)} sufixo="cm" />
                  <Erro msg={erros.alturaCm} />
                </Bloco>
              </div>
              <Bloco>
                <Rotulo dica="Usado só nos cálculos do metabolismo.">Sexo biológico</Rotulo>
                <Opcoes
                  opcoes={[
                    { valor: "feminino", nome: "Feminino" },
                    { valor: "masculino", nome: "Masculino" },
                  ]}
                  valor={r.sexo}
                  onChange={(v) => set("sexo", v as R["sexo"])}
                />
                <Erro msg={erros.sexo} />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional. Se você fez bioimpedância ou dobras cutâneas, o cálculo fica mais preciso.">Percentual de gordura</Rotulo>
                <div className="max-w-[12rem]">
                  <Entrada type="number" inputMode="decimal" step="0.1" value={String(r.percentualGordura ?? "")} onChange={(e) => set("percentualGordura", e.target.value as unknown as number)} sufixo="%" />
                </div>
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional. Ajuda a acompanhar sua evolução além da balança.">Medidas corporais</Rotulo>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(
                    [
                      ["cinturaCm", "Cintura"],
                      ["abdomenCm", "Abdômen"],
                      ["quadrilCm", "Quadril"],
                      ["bracoCm", "Braço"],
                      ["coxaCm", "Coxa"],
                    ] as const
                  ).map(([k, nome]) => (
                    <label key={k} className="text-sm text-zinc-400">
                      {nome}
                      <div className="mt-1">
                        <Entrada type="number" inputMode="decimal" value={String(r.medidas?.[k] ?? "")} onChange={(e) => setMedida(k, e.target.value)} sufixo="cm" />
                      </div>
                    </label>
                  ))}
                </div>
              </Bloco>
            </>
          )}

          {etapa === 1 && (
            <>
              <Bloco>
                <Rotulo>Qual é o seu principal objetivo?</Rotulo>
                <Opcoes opcoes={OBJETIVOS} valor={r.objetivo} onChange={(v) => set("objetivo", v)} colunas={1} />
                <Erro msg={erros.objetivo} />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional.">Tem um peso que gostaria de alcançar?</Rotulo>
                <div className="max-w-[12rem]">
                  <Entrada type="number" inputMode="decimal" value={String(r.pesoDesejadoKg ?? "")} onChange={(e) => set("pesoDesejadoKg", e.target.value as unknown as number)} sufixo="kg" />
                </div>
              </Bloco>
              <Bloco>
                <Rotulo dica="Considere trabalho, deslocamento e exercícios.">Nível de atividade física</Rotulo>
                <Opcoes opcoes={NIVEIS_ATIVIDADE} valor={r.nivelAtividade} onChange={(v) => set("nivelAtividade", v)} colunas={1} />
                <Erro msg={erros.nivelAtividade} />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional. Ex.: musculação 4x por semana às 18h, corrida aos sábados.">Quais exercícios você faz e quando?</Rotulo>
                <Entrada value={r.exercicios} onChange={(e) => set("exercicios", e.target.value)} placeholder="Descreva em poucas palavras" />
              </Bloco>
            </>
          )}

          {etapa === 2 && (
            <>
              <Bloco>
                <Rotulo>Quantas refeições você costuma fazer por dia?</Rotulo>
                <Opcoes
                  colunas={4}
                  opcoes={[3, 4, 5, 6].map((n) => ({ valor: n, nome: `${n} refeições` }))}
                  valor={Number(r.refeicoesPorDia)}
                  onChange={(v) => set("refeicoesPorDia", v)}
                />
              </Bloco>
              <div className="grid gap-6 sm:grid-cols-2">
                <Bloco>
                  <Rotulo>Que horas você acorda?</Rotulo>
                  <Entrada type="time" value={r.acorda} onChange={(e) => set("acorda", e.target.value)} />
                  <Erro msg={erros.acorda} />
                </Bloco>
                <Bloco>
                  <Rotulo>Que horas você dorme?</Rotulo>
                  <Entrada type="time" value={r.dorme} onChange={(e) => set("dorme", e.target.value)} />
                  <Erro msg={erros.dorme} />
                </Bloco>
              </div>
              <Bloco>
                <Rotulo dica="Opcional. Ex.: café 7h, almoço 12h30, lanche 16h, jantar 20h.">Horários em que prefere comer</Rotulo>
                <Entrada value={r.horariosRefeicoes} onChange={(e) => set("horariosRefeicoes", e.target.value)} placeholder="Seus horários" />
              </Bloco>
              <Bloco>
                <Rotulo>Você trabalha ou estuda em qual turno?</Rotulo>
                <Opcoes
                  colunas={3}
                  opcoes={[
                    { valor: "dia", nome: "De dia" },
                    { valor: "noite", nome: "À noite" },
                    { valor: "alternado", nome: "Turnos alternados" },
                  ]}
                  valor={r.turno}
                  onChange={(v) => set("turno", v as R["turno"])}
                />
              </Bloco>
              <Bloco>
                <Rotulo>Seus horários são</Rotulo>
                <Opcoes
                  opcoes={[
                    { valor: "fixos", nome: "Fixos", desc: "Quase todo dia igual." },
                    { valor: "variaveis", nome: "Variáveis", desc: "Mudam bastante de um dia para outro." },
                  ]}
                  valor={r.horariosFixos}
                  onChange={(v) => set("horariosFixos", v as R["horariosFixos"])}
                />
              </Bloco>
              <Bloco>
                <Rotulo>Como é a sua relação com a cozinha?</Rotulo>
                <Opcoes
                  colunas={3}
                  opcoes={[
                    { valor: "nao_cozinha", nome: "Quase não cozinho", desc: "Prefiro coisas prontas ou muito simples." },
                    { valor: "basico", nome: "Faço o básico", desc: "Arroz, ovos, carnes grelhadas." },
                    { valor: "cozinha_bem", nome: "Cozinho bem", desc: "Topo receitas mais elaboradas." },
                  ]}
                  valor={r.preparo}
                  onChange={(v) => set("preparo", v as R["preparo"])}
                />
              </Bloco>
              <Bloco>
                <Rotulo>Quanto tempo você tem para preparar cada refeição?</Rotulo>
                <Opcoes
                  colunas={3}
                  opcoes={[
                    { valor: "ate_15", nome: "Até 15 min" },
                    { valor: "15_30", nome: "15 a 30 min" },
                    { valor: "mais_30", nome: "Mais de 30 min" },
                  ]}
                  valor={r.tempoPreparo}
                  onChange={(v) => set("tempoPreparo", v as R["tempoPreparo"])}
                />
              </Bloco>
              <Bloco>
                <Rotulo>Com que frequência você come fora de casa?</Rotulo>
                <Opcoes
                  colunas={3}
                  opcoes={[
                    { valor: "nunca", nome: "Quase nunca" },
                    { valor: "as_vezes", nome: "Às vezes" },
                    { valor: "frequente", nome: "Com frequência" },
                  ]}
                  valor={r.comeFora}
                  onChange={(v) => set("comeFora", v as R["comeFora"])}
                />
              </Bloco>
              {r.comeFora !== "nunca" && (
                <Bloco>
                  <Rotulo>Quais refeições costumam ser fora de casa?</Rotulo>
                  <Chips opcoes={["Café da manhã", "Almoço", "Lanche", "Jantar"]} valor={r.refeicoesFora ?? []} onChange={(v) => set("refeicoesFora", v)} />
                </Bloco>
              )}
              <Bloco>
                <Rotulo>Orçamento para a alimentação</Rotulo>
                <Opcoes
                  colunas={3}
                  opcoes={[
                    { valor: "economico", nome: "Econômico" },
                    { valor: "medio", nome: "Médio" },
                    { valor: "livre", nome: "Sem restrição" },
                  ]}
                  valor={r.orcamento}
                  onChange={(v) => set("orcamento", v as R["orcamento"])}
                />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional. Uma estimativa já ajuda.">Quanta água você bebe por dia hoje?</Rotulo>
                <div className="max-w-[12rem]">
                  <Entrada type="number" inputMode="decimal" step="0.1" value={String(r.aguaLitrosDia ?? "")} onChange={(e) => set("aguaLitrosDia", e.target.value as unknown as number)} sufixo="litros" />
                </div>
              </Bloco>
            </>
          )}

          {etapa === 3 && (
            <>
              <p className="rounded-2xl border border-nx-verde/20 bg-nx-verde/[0.06] p-4 text-sm text-zinc-200">
                Quanto mais você contar, mais o cardápio fica com a sua cara. Marque o que gosta e acrescente o que faltar.
              </p>
              <Bloco>
                <Rotulo>Fontes de proteína que você gosta</Rotulo>
                <Chips opcoes={PROTEINAS} valor={r.proteinas ?? []} onChange={(v) => set("proteinas", v)} />
              </Bloco>
              <Bloco>
                <Rotulo>Carboidratos que você gosta</Rotulo>
                <Chips opcoes={CARBOIDRATOS} valor={r.carboidratos ?? []} onChange={(v) => set("carboidratos", v)} />
              </Bloco>
              <Bloco>
                <Rotulo>Frutas favoritas</Rotulo>
                <Chips opcoes={FRUTAS} valor={r.frutas ?? []} onChange={(v) => set("frutas", v)} />
              </Bloco>
              <Bloco>
                <Rotulo>Verduras e legumes que você come</Rotulo>
                <Chips opcoes={VEGETAIS} valor={r.vegetais ?? []} onChange={(v) => set("vegetais", v)} />
              </Bloco>
              <Bloco>
                <Rotulo dica="Pratos ou alimentos que você adora. Ex.: strogonoff, cuscuz, açaí.">Seus alimentos e pratos favoritos</Rotulo>
                <Tags valor={r.favoritos ?? []} onChange={(v) => set("favoritos", v)} placeholder="Digite e aperte Enter" />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional.">Algo que gostaria de comer com mais frequência?</Rotulo>
                <Tags valor={r.querComerMais ?? []} onChange={(v) => set("querComerMais", v)} placeholder="Digite e aperte Enter" />
              </Bloco>
            </>
          )}

          {etapa === 4 && (
            <>
              <div className="rounded-2xl border border-amber-300/25 bg-amber-300/[0.06] p-4 text-sm text-amber-100">
                <p className="font-semibold">Regra da NutriX</p>
                <p className="mt-1">
                  Tudo o que você colocar aqui sai de todas as refeições, de todas as opções e de todas as substituições.
                  Ele nunca vai aparecer no seu plano.
                </p>
              </div>
              <Bloco>
                <Rotulo dica="Ex.: berinjela, fígado, jiló. Pode separar por vírgula.">Alimentos que você NÃO gosta</Rotulo>
                <Tags tom="vermelho" valor={r.naoGosta ?? []} onChange={(v) => set("naoGosta", v)} placeholder="Digite e aperte Enter" />
              </Bloco>
              <Bloco>
                <Rotulo dica="Por textura, cheiro, enjoo ou qualquer outro motivo.">Alimentos que você NÃO consegue comer</Rotulo>
                <Tags tom="vermelho" valor={r.naoConsegue ?? []} onChange={(v) => set("naoConsegue", v)} placeholder="Digite e aperte Enter" />
              </Bloco>
            </>
          )}

          {etapa === 5 && (
            <>
              <Bloco>
                <Rotulo>Você tem intolerância à lactose?</Rotulo>
                <SimNao valor={!!r.intoleranciaLactose} onChange={(v) => set("intoleranciaLactose", v)} />
              </Bloco>
              <Bloco>
                <Rotulo dica="Alergias são tratadas como restrição obrigatória.">Você tem alguma alergia alimentar?</Rotulo>
                <div className="grid gap-2 sm:grid-cols-2">
                  {ALERGIAS.map((a) => {
                    const ativo = (r.alergias ?? []).includes(a.valor);
                    return (
                      <button
                        key={a.valor}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => set("alergias", ativo ? (r.alergias ?? []).filter((x) => x !== a.valor) : [...(r.alergias ?? []), a.valor])}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${ativo ? "border-red-400/60 bg-red-500/10 text-red-200" : "border-white/10 bg-white/[0.025] text-zinc-300 hover:border-white/25"}`}
                      >
                        <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${ativo ? "border-red-500 bg-red-500" : "border-white/25"}`}>
                          {ativo && <Check className="h-3 w-3 text-white" />}
                        </span>
                        {a.nome}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2">
                  <Tags tom="vermelho" valor={r.outrasAlergias ?? []} onChange={(v) => set("outrasAlergias", v)} placeholder="Outra alergia? Digite e aperte Enter" />
                </div>
              </Bloco>
              <Bloco>
                <Rotulo>Seu estilo de alimentação</Rotulo>
                <Opcoes
                  opcoes={[
                    { valor: "onivoro", nome: "Como de tudo", desc: "Inclui carnes, peixes, ovos e laticínios." },
                    { valor: "pescetariano", nome: "Pescetariano", desc: "Sem carnes, mas com peixes e frutos do mar." },
                    { valor: "vegetariano", nome: "Vegetariano", desc: "Sem carnes nem peixes. Com ovos e laticínios." },
                    { valor: "vegano", nome: "Vegano", desc: "Nada de origem animal." },
                  ]}
                  valor={r.estiloAlimentar}
                  onChange={(v) => set("estiloAlimentar", v as R["estiloAlimentar"])}
                />
              </Bloco>
              <Bloco>
                <Rotulo dica="Marque o que se aplica. O nutricionista que revisa seu plano vai considerar essas informações.">Condições de saúde</Rotulo>
                <div className="grid gap-2 sm:grid-cols-2">
                  {CONDICOES.map((c) => {
                    const ativo = (r.condicoes ?? []).includes(c.valor);
                    return (
                      <button
                        key={c.valor}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => set("condicoes", ativo ? (r.condicoes ?? []).filter((x) => x !== c.valor) : [...(r.condicoes ?? []), c.valor])}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${ativo ? "border-nx-verde/60 bg-nx-verde/[0.07] text-white" : "border-white/10 bg-white/[0.025] text-zinc-300 hover:border-white/25"}`}
                      >
                        <span className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${ativo ? "border-nx-verde bg-nx-verde" : "border-white/25"}`}>
                          {ativo && <Check className="h-3 w-3 text-zinc-950" />}
                        </span>
                        {c.nome}
                      </button>
                    );
                  })}
                </div>
                {alertaSaude && (
                  <div className="mt-3 flex gap-3 rounded-2xl border border-amber-300/25 bg-amber-300/[0.06] p-4 text-sm text-amber-100">
                    <AlertTriangle className="h-5 w-5 flex-none" />
                    <p>
                      Para essa condição, recomendamos que você também tenha acompanhamento individual com seu médico ou
                      nutricionista. Nosso nutricionista vai avaliar seu caso com atenção antes de liberar o plano.
                    </p>
                  </div>
                )}
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional.">Usa algum medicamento contínuo?</Rotulo>
                <Entrada value={r.medicamentos} onChange={(e) => set("medicamentos", e.target.value)} placeholder="Ex.: levotiroxina, metformina" />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional. Ex.: evitar sal, evitar frituras.">Algum alimento a evitar por orientação médica ou de nutricionista?</Rotulo>
                <Entrada value={r.orientacaoProfissional} onChange={(e) => set("orientacaoProfissional", e.target.value)} placeholder="Descreva" />
              </Bloco>
            </>
          )}

          {etapa === 6 && (
            <>
              <Bloco>
                <Rotulo>Você usa whey protein?</Rotulo>
                <SimNao valor={!!r.usaWhey} onChange={(v) => set("usaWhey", v)} />
              </Bloco>
              {r.usaWhey && (
                <>
                  <Bloco>
                    <Rotulo>Você gosta de tomar whey?</Rotulo>
                    <SimNao valor={!!r.gostaWhey} onChange={(v) => set("gostaWhey", v)} />
                  </Bloco>
                  <Bloco>
                    <Rotulo dica="Opcional.">Qual sabor ou marca você usa?</Rotulo>
                    <Entrada value={r.saborWhey} onChange={(e) => set("saborWhey", e.target.value)} placeholder="Ex.: chocolate" />
                  </Bloco>
                </>
              )}
              <p className="rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-sm text-zinc-400">
                O whey só entra no seu plano se você usa e gosta. Caso contrário, toda a proteína vem da comida.
              </p>
              <Bloco>
                <Rotulo>Você usa creatina?</Rotulo>
                <SimNao valor={!!r.usaCreatina} onChange={(v) => set("usaCreatina", v)} />
              </Bloco>
              <Bloco>
                <Rotulo dica="Opcional.">Outros suplementos</Rotulo>
                <Entrada value={r.outrosSuplementos} onChange={(e) => set("outrosSuplementos", e.target.value)} placeholder="Ex.: ômega 3, vitamina D" />
              </Bloco>
            </>
          )}

          {etapa === 7 && (
            <>
              <p className="text-zinc-400">
                Seu plano cobre os 7 dias da semana, de segunda a domingo. Se quiser, você pode ter uma refeição livre por
                semana, em que come o que quiser. Ela é opcional.
              </p>
              <Bloco>
                <Rotulo>Você quer uma refeição livre por semana?</Rotulo>
                <SimNao
                  valor={!!r.querRefeicaoLivre}
                  onChange={(v) => {
                    set("querRefeicaoLivre", v);
                    if (!v) {
                      set("diaRefeicaoLivre", null);
                      set("refeicaoLivreQual", null);
                    }
                  }}
                />
              </Bloco>
              {r.querRefeicaoLivre && (
                <>
                  <Bloco>
                    <Rotulo>Em qual dia?</Rotulo>
                    <Opcoes colunas={4} opcoes={DIAS_SEMANA} valor={r.diaRefeicaoLivre ?? null} onChange={(v) => set("diaRefeicaoLivre", v)} />
                    <Erro msg={erros.diaRefeicaoLivre} />
                  </Bloco>
                  <Bloco>
                    <Rotulo dica="Opcional. Se não escolher, deixamos no jantar.">Qual refeição?</Rotulo>
                    <Opcoes
                      colunas={4}
                      opcoes={[
                        { valor: "cafe", nome: "Café da manhã" },
                        { valor: "almoco", nome: "Almoço" },
                        { valor: "lanche", nome: "Lanche" },
                        { valor: "jantar", nome: "Jantar" },
                      ]}
                      valor={r.refeicaoLivreQual ?? null}
                      onChange={(v) => set("refeicaoLivreQual", v as R["refeicaoLivreQual"])}
                    />
                  </Bloco>
                </>
              )}
            </>
          )}

          {etapa === 8 && <Revisao r={r} irPara={setEtapa} />}
        </div>

        {etapa === 8 && (
          <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 p-4">
            <input
              type="checkbox"
              className="mt-1 h-5 w-5 accent-[#2bd67b]"
              checked={r.confirmaVeracidade === true}
              onChange={(e) => set("confirmaVeracidade", e.target.checked as true)}
            />
            <span className="text-sm text-zinc-300">
              Confirmo que as informações são verdadeiras e entendo que meu plano é revisado por um nutricionista antes de
              ser liberado. Meus dados são usados só para montar e acompanhar meu plano, conforme a LGPD.
            </span>
          </label>
        )}
        <Erro msg={erros.confirmaVeracidade} />
        {erros._geral && <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300">{erros._geral}</p>}

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-white/5 pt-6">
          <button
            type="button"
            onClick={() => setEtapa((x) => Math.max(0, x - 1))}
            disabled={etapa === 0 || enviando}
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:invisible"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          {etapa < ETAPAS.length - 1 ? (
            <button type="button" onClick={avancar} className="nx-botao px-7 py-3">
              Continuar <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={enviar}
              disabled={enviando}
              className="nx-botao px-7 py-3"
            >
              {enviando ? "Montando seu plano..." : "Enviar e montar meu plano"} <Check className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {enviando && <Montando />}
    </div>
  );
}

function Revisao({ r, irPara }: { r: R; irPara: (i: number) => void }) {
  const nomeDe = <T extends { valor: string | number; nome: string }>(lista: readonly T[], v: unknown) => lista.find((x) => x.valor === v)?.nome ?? "—";
  const juntar = (l?: string[]) => (l && l.length ? l.join(", ") : "—");
  const estilos: Record<string, string> = { onivoro: "Como de tudo", pescetariano: "Pescetariano", vegetariano: "Vegetariano", vegano: "Vegano" };
  const secoes: { etapa: number; titulo: string; linhas: [string, string][] }[] = [
    { etapa: 0, titulo: "Sobre você", linhas: [["Nome", r.nome], ["Idade", `${r.idade} anos`], ["Peso e altura", `${r.pesoKg} kg · ${r.alturaCm} cm`], ["Sexo biológico", r.sexo === "feminino" ? "Feminino" : "Masculino"]] },
    { etapa: 1, titulo: "Objetivo", linhas: [["Objetivo", nomeDe(OBJETIVOS, r.objetivo)], ["Atividade", nomeDe(NIVEIS_ATIVIDADE, r.nivelAtividade)]] },
    { etapa: 2, titulo: "Rotina", linhas: [["Refeições por dia", String(r.refeicoesPorDia)], ["Acorda e dorme", `${r.acorda} · ${r.dorme}`]] },
    { etapa: 3, titulo: "Preferências", linhas: [["Proteínas", juntar(r.proteinas)], ["Carboidratos", juntar(r.carboidratos)], ["Favoritos", juntar(r.favoritos)]] },
    { etapa: 4, titulo: "Não come", linhas: [["Não gosta", juntar(r.naoGosta)], ["Não consegue", juntar(r.naoConsegue)]] },
    {
      etapa: 5,
      titulo: "Restrições e saúde",
      linhas: [
        ["Lactose", r.intoleranciaLactose ? "Intolerante" : "Sem intolerância"],
        ["Alergias", juntar([...(r.alergias ?? []).map((a) => nomeDe(ALERGIAS, a)), ...(r.outrasAlergias ?? [])])],
        ["Estilo", estilos[r.estiloAlimentar ?? "onivoro"]!],
        ["Condições", juntar((r.condicoes ?? []).map((c) => nomeDe(CONDICOES, c)))],
      ],
    },
    { etapa: 6, titulo: "Suplementos", linhas: [["Whey", r.usaWhey ? (r.gostaWhey ? "Usa e gosta" : "Usa, mas não gosta") : "Não usa"], ["Creatina", r.usaCreatina ? "Usa" : "Não usa"]] },
    { etapa: 7, titulo: "Refeição livre", linhas: [["Refeição livre", r.querRefeicaoLivre ? `Sim, ${nomeDe(DIAS_SEMANA, r.diaRefeicaoLivre)}` : "Não, 7 dias completos"]] },
  ];
  return (
    <div className="space-y-4">
      <p className="text-zinc-400">Confira suas respostas. Você pode voltar e ajustar qualquer etapa.</p>
      {secoes.map((s) => (
        <div key={s.titulo} className="rounded-2xl border border-white/10 p-5">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-white">{s.titulo}</p>
            <button type="button" onClick={() => irPara(s.etapa)} className="text-sm font-medium text-nx-verde hover:underline">
              Editar
            </button>
          </div>
          <dl className="mt-3 space-y-1.5 text-sm">
            {s.linhas.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-zinc-500">{k}</dt>
                <dd className="text-right text-white">{v || "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
