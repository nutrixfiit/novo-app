// A IA escolhe os alimentos (combinações por refeição). Ela não calcula nada:
// as gramas e a validação ficam com o código (montar.ts).

import Anthropic from "@anthropic-ai/sdk";
import type { PerfilRestricoes } from "@/lib/nutrix/types";
import { WHEY_ID } from "./catalogo";
import { ESTRUTURA, NOMES_REFEICAO, alimentosPermitidos, type Escolhas, type Preferencias, type TipoRefeicao } from "./montar";

export interface ContextoIA {
  refeicoesPorDia: number;
  restricoes: PerfilRestricoes;
  preferencias: Preferencias;
  objetivo: string;
  rotina: { preparo?: string; tempoPreparo?: string; orcamento?: string; comeFora?: string };
  favoritos?: string;
}

export const MODELO_IA = process.env.NUTRIX_MODELO_IA || "claude-opus-5-5";

const ORIENTACAO: Record<TipoRefeicao, string> = {
  cafe: "um pão ou aveia + uma proteína leve + uma fruta",
  lanche_manha: "uma fruta + uma oleaginosa (ou proteína leve)",
  almoco: "um carboidrato + uma leguminosa + uma proteína + 2 vegetais + azeite",
  lanche_tarde: "um pão ou aveia + uma proteína leve + uma fruta",
  jantar: "um carboidrato + uma leguminosa + uma proteína + 2 vegetais + azeite",
  ceia: "uma proteína leve (pode ter uma fruta)",
};

/** Monta o pedido para a IA (texto + formato da resposta). Separado para poder comparar modelos. */
export function pedidoIA(c: ContextoIA) {
  const tipos = (ESTRUTURA[c.refeicoesPorDia] ?? ESTRUTURA[5]!).map(([t]) => t);
  const permitidos = alimentosPermitidos(c.restricoes).filter((i) => i.alimento.id !== WHEY_ID);
  const lista = permitidos.map((i) => `${i.alimento.id} | ${i.nome} | ${i.categoria}`).join("\n");

  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["refeicoes"],
    properties: {
      refeicoes: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["tipo", "combinacoes"],
          properties: {
            tipo: { type: "string", enum: tipos },
            combinacoes: { type: "array", items: { type: "array", items: { type: "string" } } },
          },
        },
      },
    },
  };

  const prompt = `Você monta o cardápio semanal da NutriX, um app brasileiro de nutrição. Escolha só os alimentos; as quantidades são calculadas depois por um programa, então não informe gramas.

Para cada refeição abaixo, proponha 7 combinações diferentes de alimentos (uma por dia da semana; o programa também usa outras como segunda opção). Use apenas os ids da lista de alimentos permitidos. Monte combinações que um brasileiro come de verdade, variadas ao longo da semana, priorizando o que a pessoa disse que gosta.

Refeições:
${tipos.map((t) => `- ${t} (${NOMES_REFEICAO[t]}): ${ORIENTACAO[t]}`).join("\n")}

Pessoa:
- Objetivo: ${c.objetivo}
- Gosta de proteínas: ${c.preferencias.proteinas.join(", ") || "não informou"}
- Gosta de carboidratos: ${c.preferencias.carboidratos.join(", ") || "não informou"}
- Frutas: ${c.preferencias.frutas.join(", ") || "não informou"}
- Vegetais: ${c.preferencias.vegetais.join(", ") || "não informou"}
- Comidas favoritas: ${c.favoritos || "não informou"}
- Cozinha: ${c.rotina.preparo ?? "?"}; tempo de preparo: ${c.rotina.tempoPreparo ?? "?"}; orçamento: ${c.rotina.orcamento ?? "?"}

A lista abaixo já exclui tudo o que a pessoa não come, não gosta, ou que é proibido por alergia, intolerância ou estilo alimentar. Nunca use um id fora dela.

Alimentos permitidos (id | nome | categoria):
${lista}`;

  return { tipos, prompt, schema };
}

/** Lê a resposta JSON da IA e devolve as combinações por refeição. */
export function lerRespostaIA(texto: string, tipos: TipoRefeicao[]): Escolhas | null {
  const json = JSON.parse(texto) as { refeicoes: { tipo: TipoRefeicao; combinacoes: string[][] }[] };
  const escolhas: Escolhas = {};
  for (const r of json.refeicoes) if (tipos.includes(r.tipo) && r.combinacoes.length) escolhas[r.tipo] = r.combinacoes;
  return Object.keys(escolhas).length ? escolhas : null;
}

export async function escolherComIA(c: ContextoIA): Promise<Escolhas | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const { tipos, prompt, schema } = pedidoIA(c);
  const client = new Anthropic();
  try {
    const resposta = await client.beta.messages.create(
      {
        model: MODELO_IA,
        max_tokens: 8000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low", format: { type: "json_schema", schema } },
        messages: [{ role: "user", content: prompt }],
      },
      { timeout: 45_000, maxRetries: 1 },
    );
    if (resposta.stop_reason === "refusal" || resposta.stop_reason === "max_tokens") return null;
    const texto = resposta.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    return lerRespostaIA(texto, tipos);
  } catch (erro) {
    console.error("IA: falha ao escolher alimentos, usando o rodízio", erro);
    return null;
  }
}
