# @nutrix/engine

Motor de cálculo e validação nutricional da NutriX. Código puro em TypeScript, sem banco e sem IA:
é a parte que garante que nenhum número do plano é inventado.

| Arquivo | O que faz | Seção da especificação |
|---|---|---|
| `src/lib/nutrix/energia.ts` | TMB (Mifflin-St Jeor ou Katch-McArdle se houver % de gordura), GET, calorias por objetivo, proteína, gordura, carboidrato, fibra e água | 3 |
| `src/lib/nutrix/validacao.ts` | Recalcula cada opção, refeição e dia a partir dos ingredientes; bloqueia alimentos rejeitados e restrições; regra do whey; 7 dias (segunda a domingo); 2 opções equivalentes; refeição livre só no dia escolhido pelo usuário; totais x metas | 2, 4, 9, 14 |
| `src/lib/nutrix/ajuste.ts` | Ajusta as gramas de uma opção para chegar perto da meta sem trocar alimentos | 9 |
| `src/lib/nutrix/adaptacao.ts` | Decide manter/reduzir/aumentar calorias pela tendência de peso, adesão e objetivo, de forma gradual | 11 |

Todos os parâmetros numéricos (fatores de atividade, déficits, g/kg de proteína etc.) ficam em
`PARAMETROS`, `TOLERANCIAS` e `REGRAS_ADAPTACAO` para revisão por nutricionista.

```bash
npm install
npm test        # 26 testes (pasta tests/nutrix)
npm run typecheck
```

Os testes usam alimentos sintéticos (fonte "teste") só para conferir a matemática. A base real virá da TBCA/TACO.
