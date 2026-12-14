# Configurar a assinatura de R$ 19,90 (Stripe)

1. **Produto e preço:** no painel do Stripe, em *Catálogo de produtos*, crie o produto **NutriX mensal** com preço **R$ 19,90**, recorrente, **mensal**, moeda BRL. Copie o ID do preço (`price_...`) para `STRIPE_PRICE_ID`.
2. **Chave secreta:** em *Desenvolvedores → Chaves de API*, copie a chave secreta (`sk_...`) para `STRIPE_SECRET_KEY`.
3. **Webhook:** em *Desenvolvedores → Webhooks*, adicione o endpoint `https://SEU-DOMINIO/api/stripe/webhook` com os eventos:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

   Copie o segredo de assinatura (`whsec_...`) para `STRIPE_WEBHOOK_SECRET`.
4. **Portal do cliente:** em *Configurações → Billing → Portal do cliente*, ative o portal e permita cancelar assinatura e atualizar forma de pagamento.
5. **Supabase:** em *Project Settings → API*, copie a chave `service_role` para `SUPABASE_SERVICE_ROLE_KEY` (nunca exponha no navegador).
6. **Supabase Auth:** em *Authentication → URL Configuration*, coloque o endereço do site em *Site URL* e adicione `https://SEU-DOMINIO/auth/callback` em *Redirect URLs*.
7. Coloque todas as variáveis de `.env.example` na hospedagem (ex.: Vercel) e faça o deploy.

Teste primeiro no **modo de teste** do Stripe, com o cartão `4242 4242 4242 4242`, qualquer data futura e qualquer CVC.

## Fluxo
Página inicial → **Assinar** → criar conta/entrar (com aceite LGPD) → pagamento no Stripe → webhook grava em `assinaturas` → `/app` liberado.
Cancelamento e troca de cartão ficam no portal do Stripe (botão "Gerenciar assinatura" em `/app`).
