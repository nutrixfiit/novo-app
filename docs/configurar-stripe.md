# Configurar as assinaturas (Stripe)

1. **Preços:** não são cadastrados no Stripe. Eles ficam na tabela `ofertas` e são editados em `/admin/planos`; o pagamento usa sempre o valor que a página mostra. Quem já assina mantém o valor contratado. Se quiser agrupar tudo num produto só, crie o produto **NutriX** no Stripe e copie o ID (`prod_...`) para `STRIPE_PRODUCT_ID` (opcional).
   Para poder abrir `/admin/planos`, a sua conta precisa de `role = 'admin'` na tabela `profiles` do Supabase.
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

8. Com tudo pronto, coloque `NEXT_PUBLIC_PAGAMENTO_ATIVO=true` na Vercel e faça um novo deploy. Até lá, os botões de assinar levam ao cadastro, sem cobrança.

Teste primeiro no **modo de teste** do Stripe, com o cartão `4242 4242 4242 4242`, qualquer data futura e qualquer CVC.

## Fluxo
Página inicial → **Assinar** → criar conta/entrar (com aceite LGPD) → pagamento no Stripe → webhook grava em `assinaturas` → `/app` liberado.
Cancelamento e troca de cartão ficam no portal do Stripe (botão "Gerenciar assinatura" em `/app`).
