# NutriX — Arquitetura proposta (v1)

## Princípio central
**A IA escolhe os alimentos; o código faz as contas.** O modelo de IA monta o cardápio (quais alimentos,
combinações, modo de preparo) respeitando preferências e rotina. Calorias e macros nunca vêm da IA:
são sempre recalculados pelo motor a partir da base TBCA/TACO, e o plano só é liberado se passar no validador.

```
Questionário ──> Motor de cálculo (metas) ──> IA monta cardápio (só ids de alimentos + gramas)
                                                     │
                                                     v
                         Ajuste de quantidades ──> Validador ──(erros)──> IA corrige
                                                     │ ok
                                                     v
                              Salva plano + histórico ──> App (7 dias, 2 opções, imagens)
                                                                │
                                                     Luna (consulta plano/histórico, sugere trocas)
```

## Componentes
| Parte | Tecnologia | Status |
|---|---|---|
| Motor de cálculo e validador | TypeScript puro (`engine/`) | Feito (26 testes) |
| Base de alimentos | TBCA/TACO importada no Supabase, com medidas caseiras e tags (lactose, glúten, carne…) | Próximo |
| Banco, login, armazenamento | Supabase novo (região São Paulo), RLS em tudo | Aguardando criação |
| Gerador de cardápio | Claude via API, com saída estruturada (JSON) e ciclo gerar → validar → corrigir | A fazer |
| App | Web app responsivo (Next.js), instalável no celular (PWA) | A fazer |
| Imagens dos pratos | Geração por IA com cache por prato (mesmo prato = mesma imagem) | A fazer |
| Luna | Claude com o plano e o histórico no contexto e a ferramenta `calcular_troca` (motor de substituição); tela em `/app/luna`, voz pelo navegador | Pronto |

## Ordem sugerida
1. Motor de cálculo e validador ✅
2. Repositório GitHub + Supabase: tabelas de perfil, questionário, alimentos, planos, pesagens, histórico
3. Importar a base TBCA/TACO e medidas caseiras
4. Questionário inicial (tela) + cálculo de metas
5. Geração do plano de 7 dias (segunda a domingo) com validação
6. Tela do plano (dias, refeições, opções, macros, preparo)
7. Substituições inteligentes
8. Acompanhamento semanal e adaptação
9. Imagens dos pratos
10. Luna
