-- Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Makes the "posts" table for the Friends tab and the "art" picture bucket.

create table if not exists public.posts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('art', 'idea')),
  name text not null check (char_length(name) between 1 and 40),
  body text not null default '' check (char_length(body) <= 2000),
  image_path text check (image_path is null or image_path ~ '^[A-Za-z0-9-]+\.(png|jpg|webp|gif)$'),
  hidden boolean not null default false   -- tick this in Table Editor to hide a post
);

alter table public.posts enable row level security;
grant select, insert on public.posts to anon;

drop policy if exists "anyone can read visible posts" on public.posts;
create policy "anyone can read visible posts" on public.posts
  for select to anon using (hidden = false);

drop policy if exists "anyone can add a post" on public.posts;
create policy "anyone can add a post" on public.posts
  for insert to anon with check (hidden = false);

-- Picture bucket: public to view, 20 MB max, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('art', 'art', true, 20971520, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

drop policy if exists "anyone can upload art" on storage.objects;
create policy "anyone can upload art" on storage.objects
  for insert to anon with check (bucket_id = 'art');

-- Already ran this before? Run just this line to raise the limit:
-- update storage.buckets set file_size_limit = 20971520 where id = 'art';
