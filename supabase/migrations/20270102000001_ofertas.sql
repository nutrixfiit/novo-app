-- Planos de assinatura (preço, recursos e destaque), lidos pela página de vendas, por /assinar e pelo pagamento.
-- Alterados em /admin/planos por quem tem profiles.role = 'admin'. A gravação passa só pelo servidor.
create table public.ofertas (
  id text primary key check (id in ('mensal', 'trimestral', 'anual')),
  nome text not null,
  preco_centavos int not null check (preco_centavos between 100 and 1000000),
  intervalo text not null check (intervalo in ('month', 'year')),
  intervalo_qtd int not null check (intervalo_qtd between 1 and 12),
  resumo text not null default '',
  recursos text[] not null default '{}',
  destaque boolean not null default false,
  ativo boolean not null default true,
  ordem int not null default 0,
  atualizado_em timestamptz not null default now()
);

alter table public.ofertas enable row level security;

-- O preço é público; não há política de escrita de propósito (só o servidor grava).
create policy "ofertas: ler" on public.ofertas for select to anon, authenticated using (true);
grant select on public.ofertas to anon, authenticated;

with comuns as (
  select array[
    'Plano alimentar de 7 dias, feito com as suas respostas',
    '2 opções equivalentes em cada refeição',
    'Gramas, medidas caseiras e modo de preparo',
    'Troca de alimentos com quantidades recalculadas',
    'Revisão do plano por nutricionista',
    'Check-in semanal de peso, medidas e fotos'
  ] as r
)
insert into public.ofertas (id, nome, preco_centavos, intervalo, intervalo_qtd, resumo, recursos, destaque, ordem)
select v.id, v.nome, v.preco, v.intervalo, v.qtd, v.resumo, comuns.r, v.destaque, v.ordem
from comuns, (values
  ('mensal', 'Mensal', 4990, 'month', 1, 'Para começar sem compromisso longo.', false, 1),
  ('trimestral', 'Trimestral', 11990, 'month', 3, 'Tempo para o plano acompanhar a sua tendência.', false, 2),
  ('anual', 'Anual', 39990, 'year', 1, 'O menor valor por mês.', true, 3)
) as v (id, nome, preco, intervalo, qtd, resumo, destaque, ordem);
