# Banco de dados da NutriX (Supabase)

| Migração | Conteúdo |
|---|---|
| `20261214000001_nutrix_schema.sql` | Tabelas: profiles, anamneses (questionário versionado), alimentos, medidas_caseiras, alimentos_rejeitados, metas, planos, avaliacoes, adaptacoes, substituicoes, luna_mensagens. RLS em todas. |
| `20261214000002_taco.sql` | 597 alimentos da TACO 4ª ed. (545 liberados para o gerador), lidos do JSON público do taco-br num commit fixo; tags e estado conforme `scripts/gerar_seed_taco.py`. |

Regras de acesso: o usuário lê só os próprios dados e envia questionário, avaliações e alimentos rejeitados.
Metas, planos, adaptações, substituições e mensagens da Luna são gravados só pelo servidor (service role),
depois de passar pelo motor de cálculo e pelo validador.

Tags de restrição (`alimentos.tags`): lactose, leite, ovo, carne, peixe, frutos_do_mar, origem_animal, gluten,
aveia, amendoim, castanhas, soja, alcool. São atribuídas por grupo e descrição, de forma conservadora
(na dúvida, marca). Pratos prontos, industrializados e miscelâneas ficam fora do gerador porque os
ingredientes não são detalhados na TACO.

Pendente: medidas caseiras (gramas por colher, unidade, filé etc.) e produtos de rótulo como whey.

Projeto Supabase: **NutriX** (ref `ojesgcolwdfbtebpzaqh`, região São Paulo). As duas migrações foram aplicadas em 14/12/2026.
