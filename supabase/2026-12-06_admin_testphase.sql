-- Admin-Seite: Testphase in der Spalte «Pro» anzeigen (6.12.2026). Ersetzt dev_user_badges aus 2026-12-04_nutzernamen_sperre.sql.
create or replace function public.dev_user_badges()
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare days int := coalesce((select (value #>> '{}')::int from public.app_config where key = 'trial_days'), 7);
begin
  if auth.uid() is distinct from '4308def9-41ee-4feb-9c8c-d8c00864de74'::uuid then
    raise exception 'Kein Zugriff';
  end if;
  return (
    select coalesce(jsonb_object_agg(p.username, jsonb_build_object(
      'badge', to_jsonb(p)->>'badge',
      'pro', coalesce((to_jsonb(p)->>'pro_purchased')::boolean, false),
      'blocked', public.username_blocked(p.username),
      'trial_end', case when p.pro_trial_started is null then null
                        else p.pro_trial_started + make_interval(days => days) end
    )), '{}'::jsonb)
    from public.profiles p
    where p.username is not null
  );
end;
$function$;
revoke all on function public.dev_user_badges() from public, anon;
grant execute on function public.dev_user_badges() to authenticated;
