-- Anstössige Nutzernamen verhindern und auf der Admin-Seite zurücksetzen.
-- 1. Sperrliste, 2. Prüfung, 3. Trigger auf profiles, 4. Admin-Funktionen.

-- 1. Sperrliste. whole = true: nur gesperrt, wenn der ganze Name (ohne Zahlen, Punkte, _) genau das Wort ist.
--    So blockt «ass» nicht «class», «hure» nicht «churer», «nazi» nicht «nazionale».
create table if not exists public.username_blocklist (
  word text primary key,
  whole boolean not null default false
);
alter table public.username_blocklist enable row level security;
-- keine Policies: nur Datenbankfunktionen lesen die Liste

insert into public.username_blocklist (word, whole) values
  -- Deutsch
  ('fick', false), ('fotze', false), ('wichser', false), ('wixer', false), ('hurensohn', false),
  ('arschloch', false), ('schlampe', false), ('missgeburt', false), ('spast', false),
  ('schwuchtel', false), ('kanake', false), ('neger', false), ('vergewaltig', false),
  ('kinderporno', false), ('titten', false), ('pimmel', false), ('muschi', false),
  ('hure', true), ('schwanz', true), ('arsch', true), ('nutte', false), ('behindert', false),
  -- Englisch
  ('fuck', false), ('cunt', false), ('nigger', false), ('nigga', false), ('faggot', false),
  ('retard', false), ('whore', false), ('slut', false), ('bitch', false), ('pussy', false),
  ('blowjob', false), ('cumshot', false), ('porn', false), ('rapist', true), ('dildo', false),
  ('motherfuck', false), ('shit', false), ('penis', false), ('vagina', false),
  ('pedo', false), ('paedo', false), ('rape', true), ('ass', true), ('dick', true), ('cock', true),
  ('cum', true), ('sex', true), ('anal', true), ('tits', true), ('piss', true), ('kys', true), ('kkk', true),
  -- Französisch
  ('putain', false), ('salope', false), ('connard', false), ('encule', false), ('pute', true), ('merde', true),
  -- Italienisch
  ('cazzo', false), ('stronzo', false), ('vaffanculo', false), ('troia', true), ('puttana', false), ('negro', true),
  -- Hass und Extremismus
  ('hitler', false), ('siegheil', false), ('heilhitler', false), ('nazi', true), ('nsdap', false),
  -- Verwechslung mit dir oder der App
  ('screenreview', false), ('admin', true), ('support', true), ('moderator', true), ('official', true)
on conflict (word) do nothing;

-- 2. Name vereinfachen: Kleinbuchstaben, Umlaute, Leetspeak (4→a, 0→o …), nur Buchstaben
create or replace function public.username_norm(s text)
returns text language sql immutable as $$
  select regexp_replace(
    translate(
      replace(replace(replace(replace(lower(coalesce(s, '')), 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss'),
      'àáâèéêëìíîïòóôùúûç4310579@$!|',
      'aaaeeeeiiiiooouuucaeiostgasii'),
    '[^a-z]', '', 'g')
$$;

-- Prüft, ob ein Name gesperrt ist. Gedehnte Buchstaben («fuuuck») werden auch erkannt.
create or replace function public.username_blocked(name text)
returns boolean language sql stable security definer set search_path to 'public' as $$
  with n as (
    select public.username_norm(name) as a,
           regexp_replace(public.username_norm(name), '(.)\1+', '\1', 'g') as b
  )
  select exists (
    select 1 from public.username_blocklist w, n
    where case
      when w.whole then n.a = public.username_norm(w.word) or n.b = public.username_norm(w.word)
      else position(public.username_norm(w.word) in n.a) > 0
        or (public.username_norm(w.word) !~ '(.)\1' and position(public.username_norm(w.word) in n.b) > 0)
    end
  )
$$;

-- 3. Trigger: bei der Registrierung neutralen Namen vergeben (sonst schlägt die Registrierung fehl),
--    beim Ändern im Profil mit Meldung ablehnen. Lias ist ausgenommen.
create or replace function public.username_neutral()
returns text language plpgsql volatile security definer set search_path to 'public' as $$
declare n text;
begin
  loop
    n := 'nutzer' || (10000 + floor(random() * 90000))::int;
    exit when not exists (select 1 from public.profiles where username = n);
  end loop;
  return n;
end;
$$;

create or replace function public.username_check()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.username is null or auth.uid() = '4308def9-41ee-4feb-9c8c-d8c00864de74'::uuid then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.username is not distinct from old.username then
    return new;
  end if;
  if public.username_blocked(new.username) then
    if tg_op = 'INSERT' then
      new.username := public.username_neutral();
    else
      raise exception 'Dieser Name ist nicht erlaubt. / This name is not allowed.' using hint = 'username_blocked';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists username_check on public.profiles;
create trigger username_check
  before insert or update of username on public.profiles
  for each row execute function public.username_check();

-- 4a. Admin: Name zurücksetzen (neutraler Name, der Nutzer kann im Profil einen neuen wählen)
create or replace function public.dev_reset_username(p_username text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare n text;
begin
  if auth.uid() is distinct from '4308def9-41ee-4feb-9c8c-d8c00864de74'::uuid then
    raise exception 'Kein Zugriff';
  end if;
  n := public.username_neutral();
  update public.profiles set username = n where username = p_username;
  if not found then raise exception 'Nutzer nicht gefunden'; end if;
  return n;
end;
$$;
revoke all on function public.dev_reset_username(text) from public, anon;
grant execute on function public.dev_reset_username(text) to authenticated;

-- 4b. Admin-Tabelle: zusätzlich markieren, welche bestehenden Namen gegen die Liste verstossen
create or replace function public.dev_user_badges()
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if auth.uid() is distinct from '4308def9-41ee-4feb-9c8c-d8c00864de74'::uuid then
    raise exception 'Kein Zugriff';
  end if;
  return (
    select coalesce(jsonb_object_agg(p.username, jsonb_build_object(
      'badge', to_jsonb(p)->>'badge',
      'pro', coalesce((to_jsonb(p)->>'pro_purchased')::boolean, false),
      'blocked', public.username_blocked(p.username)
    )), '{}'::jsonb)
    from public.profiles p
    where p.username is not null
  );
end;
$function$;
revoke all on function public.dev_user_badges() from public, anon;
grant execute on function public.dev_user_badges() to authenticated;

revoke all on function public.username_blocked(text) from public, anon;
revoke all on function public.username_neutral() from public, anon, authenticated;
