-- Admin-Seite: Spalte «Pro» in der Nutzertabelle (Pro, Elite, Founder).
-- Liest badge und pro_purchased über to_jsonb, damit die Funktion auch läuft,
-- falls eine der Spalten fehlt. Nur für Lias.
create or replace function public.dev_user_badges()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if auth.uid() is distinct from '4308def9-41ee-4feb-9c8c-d8c00864de74'::uuid then
    raise exception 'Kein Zugriff';
  end if;
  return (
    select coalesce(jsonb_object_agg(p.username, jsonb_build_object(
      'badge', to_jsonb(p)->>'badge',
      'pro', coalesce((to_jsonb(p)->>'pro_purchased')::boolean, false)
    )), '{}'::jsonb)
    from public.profiles p
    where p.username is not null
  );
end;
$function$;

revoke all on function public.dev_user_badges() from public, anon;
grant execute on function public.dev_user_badges() to authenticated;
