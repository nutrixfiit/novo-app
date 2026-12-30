import Anthropic from "@anthropic-ai/sdk";
import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod/v4"; // betaZodTool exige os esquemas do zod 4
import { PAGAMENTO_ATIVO } from "@/lib/config";
import { alimentosPermitidos } from "@/lib/gerador/montar";
import { restricoesDoUsuario } from "@/lib/gerador/restricoes";
import type { DiaSalvo } from "@/lib/gerador/substituir";
import { INSTRUCOES, LIMITE_DIARIO, TAMANHO_MAXIMO, calcularTroca, textoContexto } from "@/lib/luna/contexto";
import { OBJETIVOS } from "@/lib/questionario/esquema";
import { criarClienteAdmin, criarClienteServidor } from "@/lib/supabase/server";

export const maxDuration = 60;

const MODELO = process.env.NUTRIX_MODELO_LUNA || process.env.NUTRIX_MODELO_IA || "claude-opus-5-5";
const HISTORICO = 20;

const corpo = z.object({ mensagem: z.string().trim().min(1).max(TAMANHO_MAXIMO) });
const erro = (status: number, codigo: string, texto: string) => Response.json({ codigo, erro: texto }, { status });

/** Meia-noite de hoje em São Paulo (UTC-3, sem horário de verão). */
function inicioDoDia(): string {
  const dia = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  return `${dia}T00:00:00-03:00`;
}
function diaDaSemana(): number {
  const d = new Date(`${inicioDoDia().slice(0, 10)}T12:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}

/** Conversa com a Luna. Recebe uma mensagem e devolve a resposta em texto, aos poucos. */
export async function POST(req: Request) {
  const pedido = corpo.safeParse(await req.json().catch(() => null));
  if (!pedido.success) return erro(400, "invalida", `Escreva uma mensagem de até ${TAMANHO_MAXIMO} letras.`);
  const { mensagem } = pedido.data;

  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return erro(401, "sessao", "Sua sessão terminou. Entre de novo para falar comigo.");
  if (PAGAMENTO_ATIVO) {
    const { data: ativa } = await supabase.rpc("assinatura_ativa");
    if (!ativa) return erro(402, "assinatura", "Sua assinatura não está ativa.");
  }
  if (!process.env.ANTHROPIC_API_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return erro(503, "desligada", "Ainda estou sendo ativada. Volte daqui a pouco para a gente conversar.");

  const [{ count, error: erroLimite }, { data: anteriores }, { data: perfil }, { data: anamnese }, { data: meta }, { data: plano }, { data: rejeitados }, { data: avaliacoes }, restricoes] =
    await Promise.all([
      supabase.from("luna_mensagens").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("papel", "user").gte("created_at", inicioDoDia()),
      supabase.from("luna_mensagens").select("papel, conteudo").eq("user_id", user.id).order("id", { ascending: false }).limit(HISTORICO),
      supabase.from("profiles").select("nome").eq("id", user.id).maybeSingle(),
      supabase.from("anamneses").select("objetivo, rotina, restricoes, suplementos").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("metas").select("kcal, proteina_g, carboidrato_g, gordura_g, fibra_g, agua_ml").eq("user_id", user.id).eq("vigente", true).maybeSingle(),
      supabase.from("planos").select("conteudo").eq("user_id", user.id).eq("status", "ativo").maybeSingle(),
      supabase.from("alimentos_rejeitados").select("termo, tag").eq("user_id", user.id),
      supabase.from("avaliacoes").select("data, peso_kg").eq("user_id", user.id).not("peso_kg", "is", null).order("data", { ascending: false }).limit(8),
      restricoesDoUsuario(supabase, user.id),
    ]);
  // Sem conseguir contar, não libera: o limite protege o custo da IA.
  if (erroLimite) return erro(503, "falha", "Não consegui abrir nossa conversa agora. Tente de novo em instantes.");
  if ((count ?? 0) >= LIMITE_DIARIO) return erro(429, "limite", `Chegamos às ${LIMITE_DIARIO} mensagens de hoje. Amanhã a gente continua.`);

  const dias = (plano?.conteudo as { dias?: DiaSalvo[] } | undefined)?.dias ?? null;
  const permitidos = new Set(restricoes ? alimentosPermitidos(restricoes).map((i) => i.alimento.id) : []);

  const contexto = textoContexto({
    nome: perfil?.nome?.split(" ")[0],
    objetivo: OBJETIVOS.find((o) => o.valor === anamnese?.objetivo)?.nome,
    hoje: diaDaSemana(),
    meta: meta && {
      kcal: meta.kcal,
      proteinaG: meta.proteina_g,
      carboidratoG: meta.carboidrato_g,
      gorduraG: meta.gordura_g,
      fibraG: meta.fibra_g,
      aguaMl: meta.agua_ml,
    },
    dias,
    rotina: anamnese?.rotina ?? {},
    restricoes: anamnese?.restricoes ?? {},
    suplementos: anamnese?.suplementos ?? {},
    naoCome: [...new Set((rejeitados ?? []).flatMap((r) => [r.termo, r.tag].filter((x): x is string => !!x)))].sort(),
    pesagens: (avaliacoes ?? []).map((a) => ({ data: a.data, pesoKg: Number(a.peso_kg) })).reverse(),
  });

  // As mensagens são gravadas pelo servidor (o usuário só lê as dele).
  const admin = criarClienteAdmin();
  const { data: gravada, error: erroGravar } = await admin.from("luna_mensagens").insert({ user_id: user.id, papel: "user", conteudo: mensagem }).select("id").single();
  if (erroGravar) {
    console.error("luna: gravar mensagem", erroGravar);
    return erro(503, "falha", "Não consegui abrir nossa conversa agora. Tente de novo em instantes.");
  }

  const historico = (anteriores ?? []).reverse();
  while (historico[0]?.papel === "assistant") historico.shift();

  const ferramenta = betaZodTool({
    name: "calcular_troca",
    description:
      "Lista alimentos que podem entrar no lugar de um alimento do plano, já respeitando o que a pessoa não come, com as gramas da refeição recalculadas. Só calcula: não grava nada no plano.",
    inputSchema: z.object({
      dia: z.number().int().min(1).max(7).describe("1 = segunda ... 7 = domingo"),
      refeicao: z.number().int().min(1).max(10).describe("Número da refeição no dia, como aparece em <dados>"),
      opcao: z.enum(["A", "B"]),
      alimento_id: z.string().describe("id do alimento que vai sair"),
      alimento_desejado: z.string().optional().describe("Alimento que a pessoa quer usar, se ela disse qual"),
    }),
    run: (p) => (dias ? calcularTroca(dias, permitidos, p) : "A pessoa ainda não tem um plano montado."),
    eager_input_streaming: true,
  });

  const runner = new Anthropic({ timeout: 45_000, maxRetries: 1 }).beta.messages.toolRunner(
    {
      model: MODELO,
      max_tokens: 4000,
      max_iterations: 5,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: [
        { type: "text", text: INSTRUCOES },
        { type: "text", text: contexto, cache_control: { type: "ephemeral" } },
      ],
      tools: [ferramenta],
      messages: [...historico.map((m) => ({ role: m.papel as "user" | "assistant", content: m.conteudo as string })), { role: "user" as const, content: mensagem }],
      stream: true,
    },
    { signal: req.signal },
  );

  const enc = new TextEncoder();
  let texto = "";
  const saida = new ReadableStream<Uint8Array>({
    async start(c) {
      const enviar = (t: string) => {
        texto += t;
        if (!req.signal.aborted) c.enqueue(enc.encode(t));
      };
      let falhou = false;
      try {
        let recusou = false;
        for await (const parte of runner) {
          let novoBloco = texto.length > 0;
          for await (const ev of parte) {
            if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
              if (novoBloco) enviar(" ");
              novoBloco = false;
              enviar(ev.delta.text);
            } else if (ev.type === "message_delta") recusou = ev.delta.stop_reason === "refusal";
          }
        }
        if (recusou || !texto.trim()) enviar(`${texto ? " " : ""}Com isso eu não consigo ajudar. Posso falar do seu plano, de trocas ou de preparo.`);
      } catch (e) {
        falhou = true;
        if (!req.signal.aborted) console.error("luna: falha na resposta", e);
      }
      if (texto.trim()) await admin.from("luna_mensagens").insert({ user_id: user.id, papel: "assistant", conteudo: texto.trim() });
      // Falha nossa, sem nenhuma resposta: não conta no limite do dia.
      else if (!req.signal.aborted) await admin.from("luna_mensagens").delete().eq("id", gravada.id);
      if (req.signal.aborted) return;
      if (falhou) c.error(new Error("luna"));
      else c.close();
    },
  });
  return new Response(saida, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
