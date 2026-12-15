-- Plano de 7 dias (segunda a domingo). A refeição livre semanal é opcional:
-- o usuário marca no questionário se quer e escolhe o dia (1 = segunda ... 7 = domingo).
alter table public.anamneses
  add column refeicao_livre boolean not null default false,
  add column refeicao_livre_dia smallint check (refeicao_livre_dia between 1 and 7),
  add constraint anamneses_refeicao_livre_dia_chk
    check ((refeicao_livre and refeicao_livre_dia is not null) or (not refeicao_livre and refeicao_livre_dia is null));

comment on column public.anamneses.refeicao_livre is 'Usuário quer uma refeição livre por semana (opcional).';
comment on column public.anamneses.refeicao_livre_dia is 'Dia escolhido para a refeição livre: 1 = segunda ... 7 = domingo.';
