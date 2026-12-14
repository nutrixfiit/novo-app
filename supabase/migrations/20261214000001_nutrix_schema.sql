-- NutriX: esquema inicial
-- Princípio: valores nutricionais vêm só da tabela `alimentos` (TACO/TBCA/rótulo); planos guardam ids + gramas.

create extension if not exists unaccent with schema extensions;

-- Tipos ---------------------------------------------------------------------
create type public.sexo as enum ('masculino', 'feminino');
create type public.objetivo as enum (
  'emagrecimento', 'perda_gordura_preservando_massa', 'ganho_massa',
  'hipertrofia_controle_gordura', 'manutencao', 'reeducacao_alimentar', 'qualidade_alimentar');
create type public.nivel_atividade as enum (
  'sedentario', 'pouco_ativo', 'moderadamente_ativo', 'muito_ativo', 'extremamente_ativo');
create type public.motivo_rejeicao as enum (
  'nao_gosta', 'nao_consegue', 'alergia', 'intolerancia', 'orientacao_profissional', 'dieta');
create type public.status_plano as enum ('rascunho', 'reprovado', 'validado', 'ativo', 'arquivado');
create type public.motivo_substituicao as enum (
  'nao_gosta', 'nao_tem_em_casa', 'muito_caro', 'nao_consegue_preparar', 'quer_variar', 'outro');

-- Perfis --------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  role text not null default 'user' check (role in ('user', 'admin', 'nutricionista')),
  consentimento_lgpd_em timestamptz,          -- aceite explícito para dados de saúde
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.criar_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nome) values (new.id, new.raw_user_meta_data ->> 'nome');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.criar_profile();

-- Questionário inicial (versionado: cada envio é uma nova linha) ------------
create table public.anamneses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  idade int not null check (idade between 18 and 100),
  sexo public.sexo not null,
  peso_kg numeric(5,2) not null check (peso_kg between 30 and 300),
  altura_cm numeric(5,1) not null check (altura_cm between 120 and 230),
  percentual_gordura numeric(4,1) check (percentual_gordura between 3 and 70),
  medidas jsonb not null default '{}',          -- circunferências: {"cintura_cm": 80, ...}
  objetivo public.objetivo not null,
  nivel_atividade public.nivel_atividade not null,
  rotina jsonb not null default '{}',           -- refeições/dia, acorda, dorme, horários, turno, preparo, come fora
  preferencias jsonb not null default '{}',     -- favoritos, proteínas, carboidratos, frutas, verduras
  restricoes jsonb not null default '{}',       -- lactose, alergias, vegetariano/vegano, médicas
  suplementos jsonb not null default '{}',      -- whey (usa, gosta, sabor, restrição), creatina, ...
  whey_usa_e_gosta boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.anamneses (user_id, created_at desc);

-- Base de alimentos ---------------------------------------------------------
create table public.alimentos (
  id bigint generated always as identity primary key,
  fonte text not null check (fonte in ('TACO', 'TBCA', 'USDA', 'rotulo')),
  codigo_fonte text,                            -- id na tabela de origem
  nome text not null,
  grupo text,
  estado text not null default 'pronto' check (estado in ('cru', 'cozido', 'pronto')),
  kcal numeric(7,2) not null,                   -- por 100 g
  proteina_g numeric(6,2) not null default 0,
  carboidrato_g numeric(6,2) not null default 0,
  gordura_g numeric(6,2) not null default 0,
  fibra_g numeric(6,2) not null default 0,
  sodio_mg numeric(8,2),
  micronutrientes jsonb not null default '{}',
  tags text[] not null default '{}',            -- lactose, gluten, ovo, carne, peixe, frutos_do_mar, origem_animal, amendoim, castanhas, soja, whey, alcool
  ativo_no_plano boolean not null default true, -- pode ser usado pelo gerador
  user_id uuid references auth.users (id) on delete cascade, -- null = base pública; preenchido = produto do usuário (rótulo)
  created_at timestamptz not null default now(),
  unique (fonte, codigo_fonte)
);
create index alimentos_tags_idx on public.alimentos using gin (tags);
create index alimentos_nome_idx on public.alimentos (lower(nome));
create index on public.alimentos (user_id);

create table public.medidas_caseiras (
  id bigint generated always as identity primary key,
  alimento_id bigint not null references public.alimentos (id) on delete cascade,
  nome text not null,                           -- "colher de sopa cheia", "unidade média", "filé médio"
  gramas numeric(7,2) not null check (gramas > 0),
  fonte text,                                   -- ex.: IBGE POF 2008-2009
  unique (alimento_id, nome)
);

-- Alimentos rejeitados e restrições obrigatórias ------------------------------
create table public.alimentos_rejeitados (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  alimento_id bigint references public.alimentos (id) on delete cascade,
  termo text,                                   -- ex.: "batata doce" (cobre todas as variações)
  tag text,                                     -- ex.: "lactose" (restrição por grupo)
  motivo public.motivo_rejeicao not null,
  created_at timestamptz not null default now(),
  check (alimento_id is not null or termo is not null or tag is not null)
);
create index on public.alimentos_rejeitados (user_id);
create index on public.alimentos_rejeitados (alimento_id);

-- Metas calculadas (histórico) ------------------------------------------------
create table public.metas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  anamnese_id uuid references public.anamneses (id) on delete set null,
  tmb int not null, get int not null, formula_tmb text not null,
  kcal int not null, proteina_g int not null, carboidrato_g int not null, gordura_g int not null,
  fibra_g int not null, agua_ml int not null,
  peso_referencia_kg numeric(5,1), ajuste_calorico_pct numeric(5,3),
  avisos text[] not null default '{}',
  motivo text not null default 'inicial',       -- inicial | adaptacao | revisao
  vigente boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index metas_uma_vigente on public.metas (user_id) where vigente;
create index on public.metas (user_id);
create index on public.metas (anamnese_id);

-- Planos alimentares ----------------------------------------------------------
create table public.planos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  meta_id uuid references public.metas (id) on delete set null,
  status public.status_plano not null default 'rascunho',
  conteudo jsonb not null,                      -- 6 dias, refeições, 2 opções, itens (alimento_id + gramas), preparo, imagem
  validacao jsonb,                              -- resultado do validador (erros, avisos, totais)
  created_at timestamptz not null default now(),
  ativado_em timestamptz,
  arquivado_em timestamptz
);
create unique index planos_um_ativo on public.planos (user_id) where status = 'ativo';
create index on public.planos (user_id);
create index on public.planos (meta_id);

-- Acompanhamento --------------------------------------------------------------
create table public.avaliacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  data date not null default current_date,
  peso_kg numeric(5,2) check (peso_kg between 30 and 300),
  circunferencia_abdominal_cm numeric(5,1),
  medidas jsonb not null default '{}',
  adesao numeric(3,2) check (adesao between 0 and 1),
  dificuldades text,
  created_at timestamptz not null default now()
);
create index on public.avaliacoes (user_id, data desc);

create table public.adaptacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  meta_anterior_id uuid references public.metas (id) on delete set null,
  meta_nova_id uuid references public.metas (id) on delete set null,
  acao text not null,
  decisao jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.adaptacoes (user_id);
create index on public.adaptacoes (meta_anterior_id);
create index on public.adaptacoes (meta_nova_id);

create table public.substituicoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plano_id uuid not null references public.planos (id) on delete cascade,
  dia int not null check (dia between 1 and 6),
  refeicao text not null,
  opcao int not null check (opcao in (1, 2)),
  alimento_original_id bigint references public.alimentos (id),
  alimento_novo_id bigint references public.alimentos (id),
  gramas_novas numeric(7,2),
  motivo public.motivo_substituicao not null,
  origem text not null default 'app' check (origem in ('app', 'luna')),
  created_at timestamptz not null default now()
);
create index on public.substituicoes (user_id, created_at desc);
create index on public.substituicoes (plano_id);
create index on public.substituicoes (alimento_original_id);
create index on public.substituicoes (alimento_novo_id);

-- Luna ------------------------------------------------------------------------
create table public.luna_mensagens (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  papel text not null check (papel in ('user', 'assistant')),
  conteudo text not null,
  created_at timestamptz not null default now()
);
create index on public.luna_mensagens (user_id, created_at);

-- RLS -------------------------------------------------------------------------
-- Usuário lê o que é seu. Escritas sensíveis (metas, planos, adaptações, mensagens da Luna)
-- são feitas só pelo servidor (service role), que roda o motor de cálculo e o validador.
alter table public.profiles enable row level security;
alter table public.anamneses enable row level security;
alter table public.alimentos enable row level security;
alter table public.medidas_caseiras enable row level security;
alter table public.alimentos_rejeitados enable row level security;
alter table public.metas enable row level security;
alter table public.planos enable row level security;
alter table public.avaliacoes enable row level security;
alter table public.adaptacoes enable row level security;
alter table public.substituicoes enable row level security;
alter table public.luna_mensagens enable row level security;

create policy "perfil: ler o próprio" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "perfil: editar o próprio" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()) and role = 'user');

create policy "anamnese: ler as próprias" on public.anamneses for select to authenticated using (user_id = (select auth.uid()));
create policy "anamnese: enviar" on public.anamneses for insert to authenticated with check (user_id = (select auth.uid()));

create policy "alimentos: ler base pública e próprios" on public.alimentos for select to authenticated
  using (user_id is null or user_id = (select auth.uid()));
create policy "alimentos: cadastrar produto próprio" on public.alimentos for insert to authenticated
  with check (user_id = (select auth.uid()) and fonte = 'rotulo');

create policy "medidas: ler" on public.medidas_caseiras for select to authenticated using (true);

create policy "rejeitados: ler" on public.alimentos_rejeitados for select to authenticated using (user_id = (select auth.uid()));
create policy "rejeitados: inserir" on public.alimentos_rejeitados for insert to authenticated with check (user_id = (select auth.uid()));
create policy "rejeitados: remover" on public.alimentos_rejeitados for delete to authenticated using (user_id = (select auth.uid()));

create policy "metas: ler" on public.metas for select to authenticated using (user_id = (select auth.uid()));
create policy "planos: ler" on public.planos for select to authenticated using (user_id = (select auth.uid()));
create policy "adaptacoes: ler" on public.adaptacoes for select to authenticated using (user_id = (select auth.uid()));

create policy "avaliacoes: ler" on public.avaliacoes for select to authenticated using (user_id = (select auth.uid()));
create policy "avaliacoes: inserir" on public.avaliacoes for insert to authenticated with check (user_id = (select auth.uid()));

create policy "substituicoes: ler" on public.substituicoes for select to authenticated using (user_id = (select auth.uid()));
create policy "luna: ler" on public.luna_mensagens for select to authenticated using (user_id = (select auth.uid()));

revoke execute on function public.criar_profile() from public, anon, authenticated;
