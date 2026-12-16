-- Check-in semanal: peso, medidas, adesão e fotos de progresso.
-- As fotos ficam no bucket privado "progresso", numa pasta com o id do usuário (<user_id>/<arquivo>).
-- Só o próprio usuário envia, vê e apaga as suas fotos; o site mostra cada foto por um link temporário.

alter table public.avaliacoes
  add column fotos text[] not null default '{}',
  add column plano_ajustado boolean not null default false;

comment on column public.avaliacoes.fotos is 'Caminhos das fotos no bucket privado "progresso" (<user_id>/<arquivo>).';
comment on column public.avaliacoes.medidas is 'Circunferências em cm, mesmas chaves do questionário: cinturaCm, abdomenCm, quadrilCm, bracoCm, coxaCm.';

-- Um check-in por dia: enviar de novo no mesmo dia substitui o anterior.
create unique index avaliacoes_um_por_dia on public.avaliacoes (user_id, data);

-- O usuário pode corrigir ou apagar os próprios check-ins.
create policy "avaliacoes: editar" on public.avaliacoes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "avaliacoes: apagar" on public.avaliacoes for delete to authenticated
  using (user_id = (select auth.uid()));

-- Fotos de progresso (privado, até 5 MB, só imagens) ---------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('progresso', 'progresso', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "progresso: enviar as próprias fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'progresso' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "progresso: ver as próprias fotos" on storage.objects for select to authenticated
  using (bucket_id = 'progresso' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "progresso: apagar as próprias fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'progresso' and (storage.foldername(name))[1] = (select auth.uid())::text);
