-- Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Makes the "comments" table for the Comments buttons. Anyone can comment with just a name.

create table if not exists public.comments (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  term text not null check (char_length(term) between 1 and 120),   -- which chapter it's on
  name text not null check (char_length(name) between 1 and 40),
  body text not null check (char_length(body) between 1 and 2000),
  hidden boolean not null default false   -- tick this in Table Editor to hide a comment
);
create index if not exists comments_term_idx on public.comments (term, created_at);

alter table public.comments enable row level security;
grant select, insert on public.comments to anon;

drop policy if exists "anyone can read visible comments" on public.comments;
create policy "anyone can read visible comments" on public.comments
  for select to anon using (hidden = false);

drop policy if exists "anyone can add a comment" on public.comments;
create policy "anyone can add a comment" on public.comments
  for insert to anon with check (hidden = false);
