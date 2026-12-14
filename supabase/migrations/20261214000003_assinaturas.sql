-- Assinaturas (R$ 19,90/mês). Gravadas só pelo servidor, a partir dos webhooks do meio de pagamento.
create table public.assinaturas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  provedor text not null default 'stripe',
  cliente_id text unique,                -- id do cliente no meio de pagamento
  assinatura_id text unique,             -- id da assinatura no meio de pagamento
  status text not null,                  -- active, trialing, past_due, canceled, unpaid, incomplete...
  valor_centavos int,
  moeda text,
  periodo_fim timestamptz,               -- acesso garantido até esta data
  cancela_no_fim boolean not null default false,
  atualizado_em timestamptz not null default now()
);

create table public.eventos_pagamento (
  id text primary key,                   -- id do evento no meio de pagamento (evita processar duas vezes)
  tipo text not null,
  recebido_em timestamptz not null default now()
);

alter table public.assinaturas enable row level security;
alter table public.eventos_pagamento enable row level security;
comment on table public.eventos_pagamento is 'Acesso apenas pelo servidor (service role). Sem políticas de propósito.';

create policy "assinatura: ler a própria" on public.assinaturas for select to authenticated
  using (user_id = (select auth.uid()));

-- Usado pelo app e pela Luna para liberar o acesso.
create function public.assinatura_ativa() returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists (
    select 1 from public.assinaturas a
    where a.user_id = (select auth.uid())
      and a.status in ('active', 'trialing')
      and (a.periodo_fim is null or a.periodo_fim > now())
  );
$$;
revoke execute on function public.assinatura_ativa() from public, anon;
grant execute on function public.assinatura_ativa() to authenticated;
