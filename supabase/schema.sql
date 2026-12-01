-- MP7 Community Harbor account profiles
-- Run this entire file in Supabase Dashboard -> SQL Editor.
-- The browser never receives a service-role key.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 24),
  constraint profiles_bio_length check (char_length(bio) <= 160)
);

create unique index if not exists profiles_username_lower_key
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

-- Public profile fields are deliberately limited to username, display name,
-- and bio. Email addresses remain in auth.users and are never exposed here.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant update (username, display_name, bio) on table public.profiles to authenticated;

drop policy if exists "Public profiles are readable" on public.profiles;
create policy "Public profiles are readable"
  on public.profiles for select to anon, authenticated
  using (true);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function public.set_profile_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_profile_updated_at();

-- Validate metadata again in the database because browser input is untrusted.
-- SECURITY DEFINER lets this trigger create the profile without granting
-- browser clients direct INSERT permission.
create or replace function public.handle_new_harbor_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_username text;
  requested_display_name text;
begin
  requested_username := lower(trim(coalesce(new.raw_user_meta_data ->> 'username', '')));
  requested_display_name := trim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));

  if requested_username !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'Invalid Harbor username';
  end if;

  if char_length(requested_display_name) < 1 or char_length(requested_display_name) > 24 then
    raise exception 'Invalid Harbor display name';
  end if;

  insert into public.profiles (id, username, display_name)
  values (new.id, requested_username, requested_display_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_harbor_profile on auth.users;
create trigger on_auth_user_created_harbor_profile
  after insert on auth.users
  for each row execute function public.handle_new_harbor_user();

-- Profiles are created only by the auth.users trigger. There is intentionally
-- no browser INSERT or DELETE policy on this table. Deleting an Auth user
-- cascades to the matching profile row.
