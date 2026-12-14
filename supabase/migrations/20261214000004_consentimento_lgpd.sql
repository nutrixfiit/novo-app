-- Copia o aceite de uso de dados de saúde (LGPD) informado no cadastro para o perfil.
create or replace function public.criar_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nome, consentimento_lgpd_em)
  values (
    new.id,
    new.raw_user_meta_data ->> 'nome',
    case when new.raw_user_meta_data ? 'consentimento_lgpd_em' then now() end
  );
  return new;
end $$;
revoke execute on function public.criar_profile() from public, anon, authenticated;
