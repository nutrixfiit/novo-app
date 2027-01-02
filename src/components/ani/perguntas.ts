import { periodo, reais, type Oferta } from "@/lib/ofertas/padrao";

export interface Pergunta {
  p: string;
  r: string;
}

const lista = (itens: string[]) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} ou ${itens.at(-1)}`);

/** Respostas sobre o que o produto faz hoje. Preços vêm sempre da tabela de planos. */
export function perguntas(ofertas: Oferta[], luna: boolean): Pergunta[] {
  return [
    { p: "O que é a NutriX?", r: "É uma plataforma de nutrição personalizada. Você responde a um questionário, recebe um plano alimentar de 7 dias com quantidades e modo de preparo, troca alimentos quando quiser e acompanha sua evolução com um check-in semanal. A NutriX cuida só da alimentação e não monta treinos." },
    { p: "Como funciona a dieta personalizada?", r: "Seus dados definem o gasto de energia (equação de Mifflin-St Jeor, ou Katch-McArdle se você souber seu percentual de gordura), a meta de calorias para o seu objetivo e as quantidades de proteínas, carboidratos e gorduras. O plano distribui isso em refeições com alimentos de que você gosta. O que você rejeita, e suas alergias e intolerâncias, ficam de fora." },
    { p: "Como a inteligência artificial participa do processo?", r: `Ela ajuda a escolher e combinar os alimentos do seu plano. As calorias e os macronutrientes não são estimados pela IA: são calculados por código com a Tabela Brasileira de Composição de Alimentos (TACO).${luna ? " A Luna, nossa assistente, explica o plano e tira dúvidas." : ""}` },
    { p: "Existe acompanhamento profissional?", r: "Sim. O plano é revisado por nutricionista depois que chega até você e, se algo precisar mudar, ele é corrigido. Isso não substitui uma consulta: em caso de doença, gestação, amamentação ou uso contínuo de medicamentos, procure atendimento individual." },
    { p: "Posso substituir alimentos que não gosto?", r: "Sim. No painel você toca no alimento, vê alternativas do mesmo grupo e escolhe. As quantidades da refeição são recalculadas para manter calorias e macronutrientes próximos dos originais. Também dá para desfazer." },
    { p: "Posso atualizar minhas informações?", r: "Sim. Peso e medidas são atualizados no check-in semanal. Se a sua rotina, suas preferências ou seu objetivo mudarem, você pode responder ao questionário de novo na sua área." },
    { p: "Como acompanho minha evolução?", r: "Uma vez por semana você registra peso e quanto do plano conseguiu seguir e, se quiser, medidas e fotos. As fotos são privadas. O painel mostra o gráfico, o histórico e os ajustes que o plano já teve." },
    { p: "Como funciona a assinatura?", r: `Você escolhe o período: ${lista(ofertas.map((o) => `${reais(o.precoCentavos)} ${periodo(o)}`))}. Os recursos são os mesmos. A cobrança é no cartão, processada pela Stripe, e se renova automaticamente no fim de cada período.` },
    { p: "Posso cancelar minha assinatura?", r: "Sim, quando quiser, pela sua área de assinante. O cancelamento interrompe a próxima cobrança e o acesso continua até o fim do período já pago." },
    { p: "Meus dados estão protegidos?", r: "Seus dados ficam em servidores em São Paulo, com regras de acesso que permitem que cada pessoa veja apenas as próprias informações. O uso de dados de saúde depende do seu consentimento, conforme a LGPD." },
  ];
}
