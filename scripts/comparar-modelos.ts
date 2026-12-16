// Compara o cardápio montado por Opus, Sonnet e Haiku com o MESMO questionário de teste.
// A IA só escolhe os alimentos; as gramas e a validação são do código (montarPlano), como no site.
//
// Uso:
//   npx tsx scripts/comparar-modelos.ts --estimar        # só estima tokens e custo, sem chamar a IA
//   ANTHROPIC_API_KEY=... npx tsx scripts/comparar-modelos.ts [--vezes 2]
//
// Resultado: comparacao-modelos/relatorio.md (cardápio de cada modelo lado a lado + números).

import Anthropic from "@anthropic-ai/sdk";
import { mkdirSync, writeFileSync } from "node:fs";
import { calcularMetas } from "@/lib/nutrix/energia";
import type { PerfilRestricoes } from "@/lib/nutrix/types";
import { infoItem } from "@/lib/gerador/catalogo";
import { lerRespostaIA, pedidoIA, type ContextoIA } from "@/lib/gerador/ia";
import { alimentosPermitidos, montarPlano, type Escolhas, type Preferencias } from "@/lib/gerador/montar";

// Preços por 1 milhão de tokens em US$ (platform.claude.com/docs/en/about-claude/pricing, dez/2026).
const MODELOS = [
  { id: "claude-opus-5-5", nome: "Opus 5.5", entrada: 4, saida: 20, fallback: true },
  { id: "claude-sonnet-5-5", nome: "Sonnet 5.5", entrada: 2, saida: 10, fallback: true },
  { id: "claude-haiku-5-5", nome: "Haiku 5.5", entrada: 0.1, saida: 0.5, fallback: false },
] as const;
const DOLAR = Number(process.env.DOLAR ?? 5.74);

// Questionário de teste (fixo): mulher, 32 anos, 70 kg, 1,65 m, emagrecimento, 5 refeições,
// sem lactose, não come fígado, refeição livre no jantar de sábado.
const restricoes: PerfilRestricoes = {
  alimentosRejeitados: ["fígado"],
  tagsProibidas: ["lactose"],
  usaEGostaDeWhey: false,
  refeicaoLivre: { dia: 6 },
};
const preferencias: Preferencias = {
  proteinas: ["Frango", "Ovos", "Peixe"],
  carboidratos: ["Arroz branco", "Batata-doce", "Pão francês"],
  frutas: ["Banana", "Maçã", "Mamão"],
  vegetais: ["Alface", "Tomate", "Brócolis"],
};
const contexto: ContextoIA = {
  refeicoesPorDia: 5,
  restricoes,
  preferencias,
  objetivo: "emagrecimento",
  rotina: { preparo: "cozinha em casa", tempoPreparo: "até 30 minutos", orcamento: "médio" },
  favoritos: "strogonoff de frango, tapioca, feijão tropeiro",
};
const metas = calcularMetas({ idade: 32, sexo: "feminino", pesoKg: 70, alturaCm: 165 }, "moderadamente_ativo", "emagrecimento");

function custoUS(m: (typeof MODELOS)[number], entrada: number, saida: number) {
  return (entrada * m.entrada + saida * m.saida) / 1_000_000;
}
const reais = (us: number) => `R$ ${(us * DOLAR).toFixed(3).replace(".", ",")}`;

function avaliar(escolhas: Escolhas) {
  const permitidos = new Set(alimentosPermitidos(restricoes).map((i) => i.alimento.id));
  const combos = Object.values(escolhas).flat();
  const ids = combos.flat();
  const foraDaLista = ids.filter((id) => !permitidos.has(id));
  const unicas = new Set(combos.map((c) => [...c].sort().join("+"))).size;
  const gostos = [...preferencias.proteinas, ...preferencias.carboidratos, ...preferencias.frutas, ...preferencias.vegetais].map((x) => x.toLowerCase());
  const comGosto = combos.filter((c) => c.some((id) => gostos.some((g) => (infoItem(id)?.nome ?? "").toLowerCase().includes(g.split(" ")[0]!)))).length;
  const r = montarPlano({ metas, restricoes, refeicoesPorDia: 5, preferencias, refeicaoLivreQual: "jantar", escolhas });
  return {
    combinacoes: combos.length,
    variedade: combos.length ? unicas / combos.length : 0,
    alimentosDiferentes: new Set(ids).size,
    foraDaLista: foraDaLista.length,
    comGosto: combos.length ? comGosto / combos.length : 0,
    validacaoOk: r.validacao.ok,
    erros: r.validacao.erros.length,
    plano: r.plano,
  };
}

function cardapioEmTexto(plano: ReturnType<typeof avaliar>["plano"]) {
  const dias = ["", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
  return plano.dias
    .map((d) => {
      const linhas = d.refeicoes.map((r) => {
        if (r.livre) return `- ${r.nome}: refeição livre`;
        const op = r.opcoes[0];
        const itens = op ? op.itens.map((i) => `${infoItem(i.alimentoId)?.nome ?? i.alimentoId} ${Math.round(i.gramas)} g`).join(", ") : "";
        return `- ${r.nome}: ${itens}`;
      });
      return `**${dias[d.dia]}**\n${linhas.join("\n")}`;
    })
    .join("\n\n");
}

async function main() {
  const { tipos, prompt, schema } = pedidoIA(contexto);
  const vezes = Number(process.argv[process.argv.indexOf("--vezes") + 1]) || 1;

  if (process.argv.includes("--estimar")) {
    // Aproximação: ~3,3 caracteres por token em português com ids; saída ~ JSON das combinações + raciocínio curto.
    const entrada = Math.round(prompt.length / 3.3);
    const combos = tipos.length * 7;
    const saidaJson = combos * 25;
    console.log(`Pedido: ${prompt.length} caracteres (~${entrada} tokens de entrada), ${tipos.length} refeições x 7 combinações`);
    for (const m of MODELOS) {
      for (const pensamento of [500, 3000]) {
        const saida = saidaJson + pensamento;
        const us = custoUS(m, entrada, saida);
        console.log(`${m.nome}: ~${saida} tokens de saída (raciocínio ~${pensamento}) => US$ ${us.toFixed(4)} = ${reais(us)} por plano`);
      }
    }
    return;
  }

  const client = new Anthropic();
  const saidaMd: string[] = [
    `# Comparação de modelos para o cardápio`,
    ``,
    `Questionário de teste: mulher, 32 anos, 70 kg, 1,65 m, emagrecimento, 5 refeições, sem lactose, não come fígado, refeição livre no jantar de sábado. Metas: ${Math.round(metas.kcal)} kcal.`,
    `Dólar usado: R$ ${DOLAR.toFixed(2).replace(".", ",")}.`,
    ``,
    `| Modelo | Rodada | Tokens entrada | Tokens saída | Custo por plano | Tempo | Combinações | Variedade | Alimentos diferentes | Fora da lista | Com algo que a pessoa gosta | Validação |`,
    `|---|---|---|---|---|---|---|---|---|---|---|---|`,
  ];
  const cardapios: string[] = [];

  for (const m of MODELOS) {
    for (let v = 1; v <= vezes; v++) {
      const inicio = Date.now();
      const resposta = await client.beta.messages.create(
        {
          model: m.id,
          max_tokens: 8000,
          ...(m.fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
          output_config: { effort: "low", format: { type: "json_schema", schema } },
          messages: [{ role: "user", content: prompt }],
        },
        { timeout: 120_000, maxRetries: 1 },
      );
      const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
      const texto = resposta.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
      const { input_tokens: ent, output_tokens: sai } = resposta.usage;
      const us = custoUS(m, ent, sai);
      if (resposta.stop_reason !== "end_turn") {
        saidaMd.push(`| ${m.nome} | ${v} | ${ent} | ${sai} | ${reais(us)} | ${segundos}s | parou: ${resposta.stop_reason} | | | | | |`);
        continue;
      }
      const escolhas = lerRespostaIA(texto, tipos) ?? {};
      const a = avaliar(escolhas);
      const pct = (x: number) => `${Math.round(x * 100)}%`;
      saidaMd.push(
        `| ${m.nome} | ${v} | ${ent} | ${sai} | ${reais(us)} | ${segundos}s | ${a.combinacoes} | ${pct(a.variedade)} | ${a.alimentosDiferentes} | ${a.foraDaLista} | ${pct(a.comGosto)} | ${a.validacaoOk ? "ok" : `${a.erros} erros`} |`,
      );
      if (v === 1) cardapios.push(`## ${m.nome}\n\n${cardapioEmTexto(a.plano)}`);
      console.log(`${m.nome} #${v}: ${ent}+${sai} tokens, ${reais(us)}, ${segundos}s`);
    }
  }

  mkdirSync("comparacao-modelos", { recursive: true });
  writeFileSync("comparacao-modelos/relatorio.md", [...saidaMd, "", "Cardápios (opção 1 de cada refeição, rodada 1):", "", ...cardapios].join("\n"));
  console.log("Relatório: comparacao-modelos/relatorio.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

