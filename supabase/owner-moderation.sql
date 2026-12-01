-- Community Harbor owner-only moderation and bans
-- Run this AFTER schema.sql and social-schema.sql.
-- Re-runnable. This migration does not delete posts or accounts.

alter table public.profiles
  add column if not exists role text not null default 'member';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and conname = 'profiles_role_allowed'
  ) then
    alter table public.profiles
      add constraint profiles_role_allowed
      check (role in ('member','owner'));
  end if;
end;
$$;

create table if not exists public.harbor_bans (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  banned_by uuid not null references public.profiles(id),
  reason text not null check (char_length(reason) between 3 and 300),
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
alter table public.harbor_bans enable row level security;

create or replace function public.harbor_current_role()
returns text language sql stable security definer set search_path = ''
as $$
  select p.role from public.profiles p
  where p.id = (select auth.uid()) limit 1
$$;

create or replace function public.harbor_is_owner()
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(public.harbor_current_role() = 'owner', false)
$$;

create or replace function public.harbor_is_banned()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.harbor_bans b
    where b.user_id = (select auth.uid())
      and (b.expires_at is null or b.expires_at > now())
  )
$$;

revoke all on function public.harbor_current_role() from public;
revoke all on function public.harbor_is_owner() from public;
revoke all on function public.harbor_is_banned() from public;
grant execute on function public.harbor_current_role() to authenticated;
grant execute on function public.harbor_is_owner() to authenticated;
grant execute on function public.harbor_is_banned() to authenticated;

grant select, insert, delete on public.harbor_bans to authenticated;
drop policy if exists "Members can see their own ban and owner can see all" on public.harbor_bans;
create policy "Members can see their own ban and owner can see all"
  on public.harbor_bans for select to authenticated
  using (user_id = (select auth.uid()) or public.harbor_is_owner());

drop policy if exists "Only owner can ban members" on public.harbor_bans;
create policy "Only owner can ban members"
  on public.harbor_bans for insert to authenticated
  with check (public.harbor_is_owner() and banned_by = (select auth.uid()) and user_id <> (select auth.uid()));

drop policy if exists "Only owner can remove bans" on public.harbor_bans;
create policy "Only owner can remove bans"
  on public.harbor_bans for delete to authenticated
  using (public.harbor_is_owner());

grant update (status) on public.harbor_posts to authenticated;
drop policy if exists "Owners can review all posts" on public.harbor_posts;
create policy "Owners can review all posts"
  on public.harbor_posts for select to authenticated
  using (public.harbor_is_owner());

drop policy if exists "Owners can approve or reject posts" on public.harbor_posts;
create policy "Owners can approve or reject posts"
  on public.harbor_posts for update to authenticated
  using (public.harbor_is_owner())
  with check (public.harbor_is_owner());

grant update (status) on public.harbor_comments to authenticated;
drop policy if exists "Owners can review all comments" on public.harbor_comments;
create policy "Owners can review all comments"
  on public.harbor_comments for select to authenticated
  using (public.harbor_is_owner());

drop policy if exists "Owners can approve or reject comments" on public.harbor_comments;
create policy "Owners can approve or reject comments"
  on public.harbor_comments for update to authenticated
  using (public.harbor_is_owner())
  with check (public.harbor_is_owner());

alter table public.harbor_reports
  add column if not exists review_status text not null default 'open',
  add column if not exists reviewed_by uuid references public.profiles(id),
  add column if not exists reviewed_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.harbor_reports'::regclass
      and conname = 'harbor_reports_review_status_allowed'
  ) then
    alter table public.harbor_reports
      add constraint harbor_reports_review_status_allowed
      check (review_status in ('open','resolved','dismissed'));
  end if;
end;
$$;

grant update (review_status, reviewed_by, reviewed_at) on public.harbor_reports to authenticated;
drop policy if exists "Owners can view all reports" on public.harbor_reports;
create policy "Owners can view all reports"
  on public.harbor_reports for select to authenticated
  using (public.harbor_is_owner());

drop policy if exists "Owners can review reports" on public.harbor_reports;
create policy "Owners can review reports"
  on public.harbor_reports for update to authenticated
  using (public.harbor_is_owner())
  with check (public.harbor_is_owner() and reviewed_by = (select auth.uid()));

drop policy if exists "Members can submit posts for review" on public.harbor_posts;
create policy "Members can submit posts for review"
  on public.harbor_posts for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and status = 'pending'
    and not public.harbor_is_banned()
  );

drop policy if exists "Members can submit comments for review" on public.harbor_comments;
create policy "Members can submit comments for review"
  on public.harbor_comments for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and status = 'pending'
    and not public.harbor_is_banned()
    and exists (
      select 1 from public.harbor_posts p
      where p.id = post_id and p.status = 'approved'
    )
  );

drop policy if exists "Members can react to approved posts" on public.harbor_reactions;
create policy "Members can react to approved posts"
  on public.harbor_reactions for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not public.harbor_is_banned()
    and exists (
      select 1 from public.harbor_posts p
      where p.id = post_id and p.status = 'approved'
    )
  );

drop policy if exists "Members can follow as themselves" on public.harbor_follows;
create policy "Members can follow as themselves"
  on public.harbor_follows for insert to authenticated
  with check (follower_id = (select auth.uid()) and not public.harbor_is_banned());

drop policy if exists "Members can send friend requests" on public.harbor_friend_requests;
create policy "Members can send friend requests"
  on public.harbor_friend_requests for insert to authenticated
  with check (
    requester_id = (select auth.uid())
    and status = 'pending'
    and not public.harbor_is_banned()
  );

drop policy if exists "Recipients can respond to requests" on public.harbor_friend_requests;
create policy "Recipients can respond to requests"
  on public.harbor_friend_requests for update to authenticated
  using (recipient_id = (select auth.uid()))
  with check (
    recipient_id = (select auth.uid())
    and status in ('accepted','declined')
    and not public.harbor_is_banned()
  );

drop policy if exists "Members can submit reports" on public.harbor_reports;
create policy "Members can submit reports"
  on public.harbor_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and not public.harbor_is_banned());

-- OWNER CLAIM — one-time step after this migration succeeds.
-- Open Authentication -> Users, copy the User UID for your account,
-- then run this with your own UUID in place of the placeholder:
--
-- update public.profiles
-- set role = 'owner'
-- where id = 'PASTE-YOUR-USER-UUID-HERE'::uuid;
--
-- Do not commit a real account UUID into this public repository.
