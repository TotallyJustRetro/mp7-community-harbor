-- Community Harbor social upgrade
-- Run once in Supabase SQL Editor AFTER schema.sql, social-schema.sql,
-- and owner-moderation.sql have already been installed.
-- Re-runnable: existing accounts and community content are retained.

begin;

-- ------------------------------------------------------------
-- 1. Public profile artwork
-- ------------------------------------------------------------
alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists cover_url text;

grant update (avatar_url, cover_url) on public.profiles to authenticated;

-- This bucket is public because profile art is intentionally displayed on
-- public player cards. Upload/delete permissions remain account-scoped below.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'harbor-profile-media',
  'harbor-profile-media',
  true,
  4194304,
  array['image/webp']::text[]
)
on conflict (id) do update
set public = true,
    file_size_limit = 4194304,
    allowed_mime_types = array['image/webp']::text[];

drop policy if exists "Members can upload own Harbor profile media" on storage.objects;
create policy "Members can upload own Harbor profile media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'harbor-profile-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Members can delete own Harbor profile media" on storage.objects;
create policy "Members can delete own Harbor profile media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'harbor-profile-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ------------------------------------------------------------
-- 2. Make regular posts and comments publish immediately
-- ------------------------------------------------------------
update public.harbor_posts
set status = 'approved'
where status = 'pending';

update public.harbor_comments
set status = 'approved'
where status = 'pending';

alter table public.harbor_posts
  alter column status set default 'approved';

alter table public.harbor_comments
  alter column status set default 'approved';

drop policy if exists "Members can submit posts for review" on public.harbor_posts;
drop policy if exists "Members can publish posts immediately" on public.harbor_posts;
create policy "Members can publish posts immediately"
  on public.harbor_posts for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and status = 'approved'
    and not public.harbor_is_banned()
  );

drop policy if exists "Members can submit comments for review" on public.harbor_comments;
drop policy if exists "Members can publish comments immediately" on public.harbor_comments;
create policy "Members can publish comments immediately" on public.harbor_comments
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and status = 'approved'
    and not public.harbor_is_banned()
    and exists (
      select 1 from public.harbor_posts p
      where p.id = post_id and p.status = 'approved'
    )
  );

-- ------------------------------------------------------------
-- 3. Allow an owner to appoint additional moderators
-- ------------------------------------------------------------
alter table public.profiles
  drop constraint if exists profiles_role_allowed;

alter table public.profiles
  add constraint profiles_role_allowed
  check (role in ('member','moderator','owner'));

create or replace function public.harbor_is_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.harbor_current_role() in ('owner','moderator'), false)
$$;

revoke all on function public.harbor_is_moderator() from public;
grant execute on function public.harbor_is_moderator() to authenticated;

-- Moderators can inspect posts/comments (including hidden items) and hide
-- reported content. Only owners retain ban-management permission.
drop policy if exists "Owners can review all posts" on public.harbor_posts;
drop policy if exists "Moderators can review all posts" on public.harbor_posts;
create policy "Moderators can review all posts"
  on public.harbor_posts for select to authenticated
  using (public.harbor_is_moderator());

drop policy if exists "Owners can approve or reject posts" on public.harbor_posts;
drop policy if exists "Moderators can hide reported posts" on public.harbor_posts;
create policy "Moderators can hide reported posts"
  on public.harbor_posts for update to authenticated
  using (public.harbor_is_moderator())
  with check (public.harbor_is_moderator());

drop policy if exists "Owners can review all comments" on public.harbor_comments;
drop policy if exists "Moderators can review all comments" on public.harbor_comments;
create policy "Moderators can review all comments"
  on public.harbor_comments for select to authenticated
  using (public.harbor_is_moderator());

drop policy if exists "Owners can approve or reject comments" on public.harbor_comments;
drop policy if exists "Moderators can hide reported comments" on public.harbor_comments;
create policy "Moderators can hide reported comments"
  on public.harbor_comments for update to authenticated
  using (public.harbor_is_moderator())
  with check (public.harbor_is_moderator());

drop policy if exists "Owners can view all reports" on public.harbor_reports;
drop policy if exists "Moderators can view all reports" on public.harbor_reports;
create policy "Moderators can view all reports"
  on public.harbor_reports for select to authenticated
  using (public.harbor_is_moderator());

drop policy if exists "Owners can review reports" on public.harbor_reports;
drop policy if exists "Moderators can review reports" on public.harbor_reports;
create policy "Moderators can review reports"
  on public.harbor_reports for update to authenticated
  using (public.harbor_is_moderator())
  with check (
    public.harbor_is_moderator()
    and reviewed_by = (select auth.uid())
  );

-- Existing owner-only ban policies are intentionally unchanged.

-- ------------------------------------------------------------
-- 4. Basic report-abuse protection
-- ------------------------------------------------------------
create index if not exists harbor_reports_open_queue_idx
  on public.harbor_reports (review_status, created_at)
  where review_status = 'open';

do $
begin
  if not exists (
    select 1
    from public.harbor_reports
    group by reporter_id, target_type, target_id
    having count(*) > 1
  ) then
    create unique index if not exists harbor_reports_one_report_per_member_target
      on public.harbor_reports (reporter_id, target_type, target_id);
  end if;
end;
$;

create or replace function public.harbor_limit_member_reports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent_reports integer;
begin
  if exists (
    select 1 from public.harbor_reports r
    where r.reporter_id = new.reporter_id
      and r.target_type = new.target_type
      and r.target_id = new.target_id
  ) then
    raise exception 'You have already reported this item.';
  end if;

  select count(*) into recent_reports
  from public.harbor_reports r
  where r.reporter_id = new.reporter_id
    and r.created_at > now() - interval '1 hour';

  if recent_reports >= 10 then
    raise exception 'Report limit reached. Please try again later.';
  end if;

  return new;
end;
$$;

drop trigger if exists harbor_reports_rate_limit on public.harbor_reports;
create trigger harbor_reports_rate_limit
  before insert on public.harbor_reports
  for each row execute function public.harbor_limit_member_reports();

commit;

-- To appoint another trusted moderator, the owner can run this manually
-- in SQL Editor after verifying that the UUID belongs to the intended account:
-- update public.profiles set role = 'moderator' where id = 'AUTH-USER-UUID';
-- Do not place real account UUIDs in this public repository.
