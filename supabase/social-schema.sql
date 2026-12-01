-- Community Harbor social layer
-- Run after schema.sql in Supabase SQL Editor.
-- Posts are held for moderator approval before appearing publicly.

alter table public.profiles
  add column if not exists avatar_emoji text not null default '⭐'
    check (avatar_emoji in ('⭐','🌴','🍄','🐢','👑','🎮','🚢','🐬','🌺','🧩','☀️','🦊')),
  add column if not exists profile_theme text not null default 'sunshine'
    check (profile_theme in ('sunshine','ocean','coral','berry'));

create table if not exists public.harbor_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 400),
  post_kind text not null default 'journal' check (post_kind in ('journal','discussion','showcase')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists harbor_posts_feed_idx on public.harbor_posts(status, created_at desc);
create index if not exists harbor_posts_author_idx on public.harbor_posts(author_id, created_at desc);
alter table public.harbor_posts enable row level security;
drop policy if exists "Approved posts and own submissions are visible" on public.harbor_posts;
create policy "Approved posts and own submissions are visible" on public.harbor_posts
  for select to anon, authenticated using (status = 'approved' or author_id = (select auth.uid()));
drop policy if exists "Members can submit posts for review" on public.harbor_posts;
create policy "Members can submit posts for review" on public.harbor_posts
  for insert to authenticated with check (author_id = (select auth.uid()) and status = 'pending');
drop policy if exists "Authors can delete their own posts" on public.harbor_posts;
create policy "Authors can delete their own posts" on public.harbor_posts
  for delete to authenticated using (author_id = (select auth.uid()));

create table if not exists public.harbor_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.harbor_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 240),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists harbor_comments_post_idx on public.harbor_comments(post_id, created_at asc);
alter table public.harbor_comments enable row level security;
drop policy if exists "Approved comments and own submissions are visible" on public.harbor_comments;
create policy "Approved comments and own submissions are visible" on public.harbor_comments
  for select to anon, authenticated using (
    author_id = (select auth.uid()) or
    (status = 'approved' and exists (
      select 1 from public.harbor_posts p where p.id = post_id and p.status = 'approved'
    ))
  );
drop policy if exists "Members can submit comments for review" on public.harbor_comments;
create policy "Members can submit comments for review" on public.harbor_comments
  for insert to authenticated with check (
    author_id = (select auth.uid()) and status = 'pending' and
    exists (select 1 from public.harbor_posts p where p.id = post_id and p.status = 'approved')
  );
drop policy if exists "Authors can delete their own comments" on public.harbor_comments;
create policy "Authors can delete their own comments" on public.harbor_comments
  for delete to authenticated using (author_id = (select auth.uid()));

create table if not exists public.harbor_reactions (
  post_id uuid not null references public.harbor_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(post_id,user_id)
);
alter table public.harbor_reactions enable row level security;
drop policy if exists "Reactions are public" on public.harbor_reactions;
create policy "Reactions are public" on public.harbor_reactions
  for select to anon, authenticated using (exists (
    select 1 from public.harbor_posts p where p.id = post_id and p.status = 'approved'
  ));
drop policy if exists "Members can react to approved posts" on public.harbor_reactions;
create policy "Members can react to approved posts" on public.harbor_reactions
  for insert to authenticated with check (user_id = (select auth.uid()) and exists (
    select 1 from public.harbor_posts p where p.id = post_id and p.status = 'approved'
  ));
drop policy if exists "Members can remove their reaction" on public.harbor_reactions;
create policy "Members can remove their reaction" on public.harbor_reactions
  for delete to authenticated using (user_id = (select auth.uid()));

create table if not exists public.harbor_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(follower_id,following_id),
  check (follower_id <> following_id)
);
alter table public.harbor_follows enable row level security;
drop policy if exists "Follow lists are public" on public.harbor_follows;
create policy "Follow lists are public" on public.harbor_follows
  for select to anon, authenticated using (true);
drop policy if exists "Members can follow as themselves" on public.harbor_follows;
create policy "Members can follow as themselves" on public.harbor_follows
  for insert to authenticated with check (follower_id = (select auth.uid()));
drop policy if exists "Members can unfollow as themselves" on public.harbor_follows;
create policy "Members can unfollow as themselves" on public.harbor_follows
  for delete to authenticated using (follower_id = (select auth.uid()));

create table if not exists public.harbor_friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> recipient_id),
  unique(requester_id,recipient_id)
);
alter table public.harbor_friend_requests enable row level security;
drop policy if exists "Users can see their own friend requests" on public.harbor_friend_requests;
create policy "Users can see their own friend requests" on public.harbor_friend_requests
  for select to authenticated using (requester_id = (select auth.uid()) or recipient_id = (select auth.uid()));
drop policy if exists "Members can send friend requests" on public.harbor_friend_requests;
create policy "Members can send friend requests" on public.harbor_friend_requests
  for insert to authenticated with check (requester_id = (select auth.uid()) and status = 'pending');
drop policy if exists "Recipients can respond to requests" on public.harbor_friend_requests;
create policy "Recipients can respond to requests" on public.harbor_friend_requests
  for update to authenticated using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()) and status in ('accepted','declined'));

create table if not exists public.harbor_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','profile')),
  target_id uuid not null,
  reason text not null check (reason in ('spam','harassment','inappropriate','privacy','other')),
  details text not null default '' check (char_length(details) <= 300),
  created_at timestamptz not null default now()
);
alter table public.harbor_reports enable row level security;
drop policy if exists "Members can submit reports" on public.harbor_reports;
create policy "Members can submit reports" on public.harbor_reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
drop policy if exists "Reporters can see their own reports" on public.harbor_reports;
create policy "Reporters can see their own reports" on public.harbor_reports
  for select to authenticated using (reporter_id = (select auth.uid()));

create table if not exists public.harbor_achievements (
  id text primary key,
  title text not null,
  description text not null,
  icon text not null default '🏅'
);
insert into public.harbor_achievements(id,title,description,icon) values
 ('first-post','First Post','Shared your first Harbor post.','✍️'),
 ('conversation-starter','Conversation Starter','Started a discussion with the crew.','💬'),
 ('helpful-crew','Helpful Crew','Made a positive contribution to the Harbor.','⚓'),
 ('board-builder','Board Builder','Shared a board-making project.','🧩'),
 ('early-crew','Early Crew','Joined during the Harbor test voyage.','🌟')
on conflict (id) do nothing;
alter table public.harbor_achievements enable row level security;
drop policy if exists "Achievement catalogue is public" on public.harbor_achievements;
create policy "Achievement catalogue is public" on public.harbor_achievements
  for select to anon, authenticated using (true);

create table if not exists public.harbor_user_achievements (
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id text not null references public.harbor_achievements(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key(user_id,achievement_id)
);
alter table public.harbor_user_achievements enable row level security;
drop policy if exists "Earned achievements are public" on public.harbor_user_achievements;
create policy "Earned achievements are public" on public.harbor_user_achievements
  for select to anon, authenticated using (true);

grant select, insert, delete on public.harbor_posts to authenticated;
grant select on public.harbor_posts to anon;
grant select, insert, delete on public.harbor_comments to authenticated;
grant select on public.harbor_comments to anon;
grant select, insert, delete on public.harbor_reactions to authenticated;
grant select on public.harbor_reactions to anon;
grant select, insert, delete on public.harbor_follows to authenticated;
grant select on public.harbor_follows to anon;
grant select, insert on public.harbor_friend_requests to authenticated;
grant update (status, updated_at) on public.harbor_friend_requests to authenticated;
grant insert, select on public.harbor_reports to authenticated;
grant select on public.harbor_achievements to anon, authenticated;
grant select on public.harbor_user_achievements to anon, authenticated;

grant update (avatar_emoji, profile_theme) on public.profiles to authenticated;

-- Moderation workflow: review pending submissions in Supabase Table Editor.
-- Change status to 'approved' to publish, or 'rejected' to keep it hidden.
-- Never grant browser users permission to set their own moderation status.
