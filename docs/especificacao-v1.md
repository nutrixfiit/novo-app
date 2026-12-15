# NUTRIX — SISTEMA INTELIGENTE DE NUTRIÇÃO PERSONALIZADA

> Especificação enviada pela Cris em 14/12/2026 (prompt 1). Texto original, só formatado em Markdown.

## 1. Objetivo do sistema
Desenvolver um sistema inteligente de nutrição capaz de criar planos alimentares totalmente personalizados, considerando dados físicos, objetivos, rotina, preferências alimentares, restrições e necessidades individuais de cada usuário.

A NutriX será responsável por calcular as necessidades nutricionais, montar dietas, distribuir refeições, determinar quantidades, calcular macronutrientes e acompanhar a evolução do usuário.

O sistema deve funcionar como uma ferramenta de nutrição inteligente, com acompanhamento profissional, precisão nos cálculos e capacidade de adaptação contínua. A experiência deve ser simples para o usuário, mas extremamente completa e criteriosa nos bastidores.

**IMPORTANTE:** Este módulo é exclusivamente responsável pela alimentação. Não deve gerar treinos, exercícios ou divisões musculares.

## 2. Questionário inicial do usuário
Antes de gerar qualquer dieta, o sistema deverá coletar as informações necessárias.

**Dados pessoais e físicos:** nome; idade; sexo biológico (para os cálculos fisiológicos); peso atual (kg); altura (cm); percentual de gordura corporal, caso saiba; circunferências e medidas corporais, caso disponíveis.

**Objetivo nutricional** (o usuário seleciona): emagrecimento; perda de gordura com preservação de massa muscular; ganho de massa muscular; hipertrofia com controle de gordura; manutenção do peso; reeducação alimentar; melhora da qualidade alimentar. Cada objetivo deverá influenciar diretamente o cálculo calórico e a distribuição dos macronutrientes.

**Nível de atividade física:** sedentário; pouco ativo; moderadamente ativo; muito ativo; extremamente ativo.

**Rotina alimentar** (perguntar): quantas refeições costuma realizar diariamente; horário em que acorda; horário em que dorme; horários em que prefere se alimentar; trabalha de dia ou à noite; horários fixos ou rotina variável; facilidade para preparar refeições; costuma comer fora de casa. A dieta deverá respeitar a realidade do usuário, sem impor horários incompatíveis com sua rotina.

**Refeição livre** (opcional, perguntar): quer uma refeição livre por semana? (sim/não). Se sim, em qual dia: segunda, terça, quarta, quinta, sexta, sábado ou domingo. A IA monta o plano conforme essa escolha.

**Preferências alimentares** (o usuário informa): alimentos favoritos; alimentos que gostaria de consumir frequentemente; fontes de proteínas preferidas; fontes de carboidratos preferidas; frutas favoritas; verduras e legumes que gosta; alimentos que não gosta; alimentos que não consegue consumir.

**REGRA FUNDAMENTAL:** Todo alimento informado como rejeitado ou não aceito deverá ser excluído de TODAS as refeições e opções da dieta. Ex.: se o usuário não gosta de batata-doce, ela não pode aparecer no café, almoço, jantar, lanches nem em nenhuma alternativa de substituição. Não adianta colocar o alimento na segunda opção.

**Restrições e intolerâncias** (perguntar): intolerância à lactose; alergia alimentar; restrições alimentares; dieta vegetariana ou vegana; restrições médicas relevantes; alimentos a evitar por orientação profissional. Alergias e intolerâncias são restrições obrigatórias, nunca simples preferências.

**Suplementação** (perguntar se utiliza): whey protein; creatina; albumina; multivitamínicos; outros. Para o whey: utiliza atualmente? gosta? qual sabor? possui alguma restrição?

**REGRA DO WHEY:** Se o usuário utiliza e gosta de whey, incluir whey em pelo menos uma refeição do plano, desde que compatível com necessidades e restrições. Não incluir whey automaticamente para quem não utiliza ou não gosta.

## 3. Motor de cálculo nutricional
Antes de gerar as refeições, calcular: 1) Taxa Metabólica Basal (TMB); 2) Gasto Energético Total (GET); 3) calorias para o objetivo; 4) proteínas; 5) carboidratos; 6) gorduras.

Utilizar fórmulas reconhecidas, como Mifflin-St Jeor, quando aplicável. Considerar idade, sexo, peso, altura e atividade física. O déficit ou superávit deve ser individualizado, evitando reduções ou aumentos exagerados.

A dieta deverá apresentar: calorias totais diárias; proteínas (g); carboidratos (g); gorduras (g); fibras; água recomendada. Macronutrientes calculados de acordo com objetivo e características individuais. **Não utilizar uma porcentagem fixa de macronutrientes para todos os usuários.**

## 4. Geração do plano alimentar
Plano de **7 dias, de segunda a domingo** (atualizado em 15/12/2026, antes eram 6 dias). Cada dia com todas as refeições, conforme a rotina e a quantidade de refeições do questionário.

**Estrutura obrigatória:** para cada refeição, **duas opções** diferentes, nutricionalmente equivalentes ou muito próximas em calorias e macros. A segunda opção não pode ser aleatória; precisa ter a mesma finalidade nutricional.

Exemplo — Café da manhã. Opção 1: 3 ovos inteiros, 2 fatias de pão integral, 1 banana. Opção 2: 1 iogurte natural, 40 g de aveia, 1 porção de fruta.

**Refeição livre:** é **opcional e escolhida pelo usuário**. No questionário ele marca se quer uma refeição livre por semana e escolhe o dia (segunda a domingo). Só nesse caso a IA inclui a refeição livre, no dia escolhido; sem essa escolha, os 7 dias vêm completos. É exceção à regra de duas opções, aparece claramente identificada e não deve comprometer desnecessariamente a estratégia semanal. No máximo 1 por semana.

Os sete dias devem ter variedade, evitando repetições excessivas. Pode reaproveitar ingredientes para facilitar compras e preparo, com diversidade suficiente.

## 5. Quantidades e medidas
Quantidades precisas sempre. Nada de "um pouco de arroz", "uma porção de frango", "algumas frutas", "uma quantidade de aveia".

Informar sempre: quantidade em gramas; medida caseira correspondente; unidades, quando aplicável. Ex.: arroz branco cozido, 150 g, aprox. 5 colheres de sopa cheias. Peito de frango, 120 g, aprox. 1 filé médio.

Diferenciar alimentos crus e cozidos, informando qual peso está sendo usado. Medidas caseiras coerentes com o peso.

## 6. Informações nutricionais de cada refeição
Cada refeição mostra seu resumo (calorias, proteínas, carboidratos, gorduras). Os valores reais devem ser calculados a partir dos ingredientes e quantidades. O usuário vê totais por refeição e total diário.

## 7. Modo de preparo
Cada refeição com instruções simples de preparo. Priorizar praticidade, ingredientes acessíveis e preparo em casa. Evitar receitas desnecessariamente complicadas.

## 8. Imagens dos alimentos
Cada refeição com imagem ilustrativa correspondente ao prato: representar corretamente os alimentos, aparência realista, boa qualidade, coerente com os ingredientes, diferente quando as refeições forem diferentes. Nada de imagem genérica de salada para um prato de arroz, carne e legumes.

## 9. Validação automática dos cálculos (uma das partes mais importantes)
Antes de entregar a dieta: 1) somar calorias de todos os alimentos; 2) somar proteínas; 3) carboidratos; 4) gorduras; 5) conferir totais de cada refeição; 6) conferir totais de cada dia; 7) comparar com as metas individuais.

A soma dos alimentos deve corresponder aos valores apresentados. O total diário é recalculado automaticamente.

**REGRA OBRIGATÓRIA:** Nunca apresentar plano com totais inventados, aproximados sem identificação ou incompatíveis com os ingredientes. Usar base nutricional confiável (TBCA ou USDA), priorizando dados do alimento e modo de preparo. Pequenas diferenças por arredondamento são aceitáveis. Se houver divergência significativa entre meta e plano, ajustar as quantidades antes de liberar.

## 10. Sistema de substituição de alimentos
O usuário substitui alimentos sem comprometer a estratégia. A substituição considera calorias, carboidratos, proteínas, gorduras, quantidade e disponibilidade, preservando o equilíbrio da refeição. Nunca sugerir alimentos rejeitados, alérgenos ou proibidos.

Motivos possíveis: não gosto; não tenho em casa; está muito caro; não consigo preparar; quero variar. A inteligência entende o contexto e apresenta alternativa adequada.

## 11. Acompanhamento e adaptação
Não é um gerador de dietas estáticas. Solicitar periodicamente: peso; medidas; circunferência abdominal; evolução do objetivo; dificuldades; adesão.

**Adaptação gradual:** ex.: começou com 90 kg, uma semana depois 89,5 kg. Avaliar evolução, adesão, rotina e contexto antes de modificar. Não alterar drasticamente por uma única pesagem. Ajustes graduais, fundamentados e coerentes.

**Histórico:** dietas anteriores; calorias anteriores; macros anteriores; pesos; medidas; substituições; preferências; evolução. Nova dieta considera o histórico.

## 12. Experiência do usuário
Interface moderna, organizada e fácil. O usuário consegue: ver os sete dias (segunda a domingo); navegar entre refeições; alternar opção 1 e 2; ver imagens; consultar quantidades e medidas; consultar calorias e macros; ver modo de preparo; solicitar substituições; consultar totais diários; acompanhar evolução; revisar o plano e suas informações nutricionais.

## 13. Assistente Luna
Assistente virtual 24h para dúvidas sobre alimentação e plano. **A Luna não cria a dieta original** (isso é exclusivo da inteligência NutriX).

A Luna consegue: explicar refeições e quantidades; responder dúvidas nutricionais simples; sugerir substituições; ajudar com alimentos que o usuário não gosta; explicar calorias e macros; orientar sobre água; consultar informações salvas e histórico; ajudar a entender a evolução.

Exemplos: "Luna, não tenho frango hoje. O que posso comer no lugar?" (consulta a refeição, verifica macros, apresenta alternativa compatível). "Luna, posso trocar meu lanche da tarde por whey?" (verifica o contexto e responde considerando o plano atual).

A Luna não altera silenciosamente a dieta oficial: informa a alteração e, quando aplicável, registra no histórico. Questões clínicas, sintomas, doenças, alergias e necessidades terapêuticas são encaminhadas para nutricionista ou profissional habilitado.

## 14. Regras de qualidade e segurança
Não recomendar dietas extremamente restritivas. Não recomendar algo incompatível com condições médicas informadas. Não inventar valores nutricionais. Não ignorar alergias e intolerâncias. Não sugerir alimentos rejeitados. Não alterar quantidades sem recalcular macros. Não apresentar informações contraditórias. Não prometer resultados específicos. Não substituir acompanhamento profissional quando necessário. Respeitar privacidade de dados pessoais e de saúde (LGPD).

## 15. Resultado esperado
1. Receber os dados do usuário. 2. Interpretar objetivos. 3. Calcular necessidades. 4. Considerar preferências e restrições. 5. Criar dieta personalizada de sete dias (segunda a domingo), com refeição livre só se o usuário pediu, no dia escolhido. 6. Duas opções por refeição, exceto refeição livre. 7. Gramas e medidas caseiras. 8. Imagens dos alimentos. 9. Calorias e macros. 10. Modos de preparo. 11. Validar matematicamente todos os totais. 12. Substituições inteligentes. 13. Acompanhar evolução semanal. 14. Adaptar gradualmente. 15. Histórico completo. 16. Integração com a Luna.

## Visão do produto
A NutriX deve entregar muito mais do que uma dieta pronta: uma experiência de nutrição personalizada, inteligente e adaptativa, em que cada plano considere a individualidade do usuário, suas preferências, rotina e evolução. O objetivo é tornar a alimentação prática, sustentável e compatível com a vida real de cada pessoa.
