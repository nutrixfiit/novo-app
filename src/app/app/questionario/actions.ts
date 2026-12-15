"use server";

import { redirect } from "next/navigation";
import { gerarPlanoDoUsuario } from "@/lib/gerador/gerar";
import { criarClienteServidor } from "@/lib/supabase/server";
import {
  esquemaQuestionario,
  precisaAcompanhamentoIndividual,
  restricoesDoQuestionario,
  wheyPermitido,
  type RespostasQuestionario,
} from "@/lib/questionario/esquema";

export type ResultadoEnvio = { ok: false; erros: Record<string, string> } | { ok: true; plano: boolean };

export async function enviarQuestionario(respostas: RespostasQuestionario): Promise<ResultadoEnvio> {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar?depois=/app/questionario");

  const validado = esquemaQuestionario.safeParse(respostas);
  if (!validado.success) {
    const erros: Record<string, string> = {};
    for (const issue of validado.error.issues) erros[issue.path.join(".")] ??= issue.message;
    return { ok: false, erros };
  }
  const q = validado.data;

  const { error: erroAnamnese } = await supabase.from("anamneses").insert({
    user_id: user.id,
    idade: q.idade,
    sexo: q.sexo,
    peso_kg: q.pesoKg,
    altura_cm: q.alturaCm,
    percentual_gordura: q.percentualGordura ?? null,
    medidas: q.medidas,
    objetivo: q.objetivo,
    nivel_atividade: q.nivelAtividade,
    rotina: {
      refeicoes_por_dia: q.refeicoesPorDia,
      acorda: q.acorda,
      dorme: q.dorme,
      horarios_refeicoes: q.horariosRefeicoes,
      turno: q.turno,
      horarios_fixos: q.horariosFixos,
      preparo: q.preparo,
      tempo_preparo: q.tempoPreparo,
      come_fora: q.comeFora,
      refeicoes_fora: q.refeicoesFora,
      orcamento: q.orcamento,
      agua_litros_dia: q.aguaLitrosDia ?? null,
      exercicios: q.exercicios,
      peso_desejado_kg: q.pesoDesejadoKg ?? null,
      refeicao_livre_qual: q.querRefeicaoLivre ? q.refeicaoLivreQual : null,
    },
    preferencias: {
      favoritos: q.favoritos,
      quer_comer_mais: q.querComerMais,
      proteinas: q.proteinas,
      carboidratos: q.carboidratos,
      frutas: q.frutas,
      vegetais: q.vegetais,
    },
    restricoes: {
      nao_gosta: q.naoGosta,
      nao_consegue: q.naoConsegue,
      intolerancia_lactose: q.intoleranciaLactose,
      alergias: q.alergias,
      outras_alergias: q.outrasAlergias,
      estilo_alimentar: q.estiloAlimentar,
      condicoes: q.condicoes,
      medicamentos: q.medicamentos,
      orientacao_profissional: q.orientacaoProfissional,
      precisa_acompanhamento_individual: precisaAcompanhamentoIndividual(q),
    },
    suplementos: {
      usa_whey: q.usaWhey,
      gosta_whey: q.gostaWhey,
      sabor_whey: q.saborWhey,
      usa_creatina: q.usaCreatina,
      outros: q.outrosSuplementos,
    },
    whey_usa_e_gosta: wheyPermitido(q),
    refeicao_livre: q.querRefeicaoLivre,
    refeicao_livre_dia: q.querRefeicaoLivre ? q.diaRefeicaoLivre : null,
  });
  if (erroAnamnese) {
    console.error("anamnese", erroAnamnese);
    return { ok: false, erros: { _geral: "Não foi possível salvar agora. Tente novamente em instantes." } };
  }

  // Restrições vindas do questionário substituem as anteriores do mesmo tipo.
  await supabase
    .from("alimentos_rejeitados")
    .delete()
    .eq("user_id", user.id)
    .in("motivo", ["nao_gosta", "nao_consegue", "alergia", "intolerancia", "dieta"]);
  const linhas = restricoesDoQuestionario(q).map((l) => ({ user_id: user.id, termo: l.termo ?? null, tag: l.tag ?? null, motivo: l.motivo }));
  if (linhas.length) {
    const { error } = await supabase.from("alimentos_rejeitados").insert(linhas);
    if (error) {
      console.error("rejeitados", error);
      return { ok: false, erros: { _geral: "Suas respostas foram salvas, mas houve um erro nas restrições. Tente enviar de novo." } };
    }
  }

  await supabase.from("profiles").update({ nome: q.nome }).eq("id", user.id);

  // Monta o plano de 7 dias na hora. Se falhar, as respostas ficam salvas e o painel oferece tentar de novo.
  const plano = await gerarPlanoDoUsuario(user.id).catch((e) => {
    console.error("gerar plano", e);
    return { ok: false as const, erro: "falha" };
  });
  return { ok: true, plano: plano.ok };
}
