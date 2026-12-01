-- Optional profile-view counter for the My Account screen.
-- Run once in Supabase SQL Editor after schema.sql has created public.profiles.
-- Counts unique signed-in visitors per profile; visitor IDs are never exposed.
begin;
create table if not exists public.harbor_profile_views (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  viewer_id uuid not null references public.profiles(id) on delete cascade,
  first_viewed_at timestamptz not null default now(),
  last_viewed_at timestamptz not null default now(),
  primary key (profile_id, viewer_id),
  check (profile_id <> viewer_id)
);
alter table public.harbor_profile_views enable row level security;
revoke all on table public.harbor_profile_views from public, anon, authenticated;
create or replace function public.record_harbor_profile_view(target_profile_id uuid)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer uuid := auth.uid();
  total_views bigint;
begin
  if target_profile_id is null then raise exception 'A profile ID is required.'; end if;
  if viewer is not null and viewer <> target_profile_id then
    insert into public.harbor_profile_views(profile_id, viewer_id)
    values (target_profile_id, viewer)
    on conflict (profile_id, viewer_id) do update set last_viewed_at = now();
  end if;
  select count(*) into total_views from public.harbor_profile_views where profile_id = target_profile_id;
  return total_views;
end;
$$;
revoke all on function public.record_harbor_profile_view(uuid) from public;
grant execute on function public.record_harbor_profile_view(uuid) to anon, authenticated;
commit;
