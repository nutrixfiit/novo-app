# NutriX

Plano alimentar personalizado de 7 dias (segunda a domingo), com contas conferidas, substituições e a
assistente Luna. Assinatura de R$ 19,90 por mês.

Site: https://nutrix-rho.vercel.app

## Regra principal

**A IA escolhe os alimentos; o código faz as contas.** Calorias e macros nunca vêm da IA: são sempre
recalculados pelo motor a partir da base TACO, e o plano só é liberado se passar no validador.
Detalhes em [`docs/arquitetura.md`](docs/arquitetura.md) e [`docs/especificacao-v1.md`](docs/especificacao-v1.md).

## Tecnologia

- Next.js 15 (App Router) + Tailwind + shadcn/ui
- Supabase (banco, login e RLS), projeto na região São Paulo
- Stripe (assinatura mensal), ver [`docs/configurar-stripe.md`](docs/configurar-stripe.md)
- Claude (Anthropic) para montar o cardápio
- Hospedagem na Vercel

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `src/app` | Páginas: landing, `/entrar`, `/assinar`, `/app` (painel e questionário), webhook do Stripe |
| `src/lib/nutrix` | Motor de cálculo, ajuste, validador e adaptação (código puro, sem IA) |
| `src/lib/gerador` | Geração do cardápio: catálogo de alimentos, chamada à IA e montagem do plano |
| `src/lib/questionario` | Esquema do questionário |
| `src/lib/supabase` | Clientes do Supabase (navegador e servidor) |
| `supabase/migrations` | Tabelas, RLS e base TACO |
| `tests` | Testes automáticos (Vitest) |

## Rodar no computador

```bash
cp .env.example .env.local   # preencha as chaves
npm install
npm run dev                  # http://localhost:3000
npm test                     # testes
```

Variáveis de ambiente: veja `.env.example`. A chave da IA é `ANTHROPIC_API_KEY`; o modelo pode ser
trocado com `NUTRIX_MODELO_IA`. Nunca coloque senhas ou chaves secretas no código.
