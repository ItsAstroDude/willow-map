-- Optional accounts + admin editing. Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Before running it, in the Supabase dashboard go to Authentication > Sign In / Providers > Email and:
--   * keep "Allow new users to sign up" ON (friends make their own accounts on the page)
--   * turn "Confirm email" OFF (Supabase's free email sender only reaches your own team's addresses,
--     so friends would never get the confirmation email)

-- Each account's name. Names are unique (case doesn't matter) and fixed once picked.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_name_key on public.profiles (lower(btrim(name)));
alter table public.profiles enable row level security;
grant select on public.profiles to anon, authenticated;
grant insert on public.profiles to authenticated;
drop policy if exists "anyone can see names" on public.profiles;
create policy "anyone can see names" on public.profiles for select to anon, authenticated using (true);
drop policy if exists "pick your own name" on public.profiles;
create policy "pick your own name" on public.profiles for insert to authenticated with check (user_id = auth.uid());

-- Who is admin. The page can't read or change this table.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- Posts and comments remember which account wrote them (empty for guests).
alter table public.comments add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.posts add column if not exists user_id uuid references auth.users(id) on delete set null;

-- Signed in: the post gets your account and your account's name. Guest: can't use a name that belongs to an account.
create or replace function public.stamp_author() returns trigger
language plpgsql security definer set search_path = public
as $$
declare pname text;
begin
  if auth.uid() is not null then
    select name into pname from public.profiles where user_id = auth.uid();
  end if;
  if pname is not null then
    new.user_id := auth.uid();
    new.name := pname;
  else
    new.user_id := null;
    if exists (select 1 from public.profiles where lower(btrim(name)) = lower(btrim(new.name))) then
      raise exception 'name_taken';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists stamp_author on public.comments;
create trigger stamp_author before insert on public.comments for each row execute function public.stamp_author();
drop trigger if exists stamp_author on public.posts;
create trigger stamp_author before insert on public.posts for each row execute function public.stamp_author();

-- Signed-in friends can post like guests; the admin can also see hidden things, edit and delete.
grant select, insert, update, delete on public.comments, public.posts to authenticated;
drop policy if exists "signed in: read" on public.comments;
create policy "signed in: read" on public.comments for select to authenticated using (hidden = false or public.is_admin());
drop policy if exists "signed in: add" on public.comments;
create policy "signed in: add" on public.comments for insert to authenticated with check (hidden = false or public.is_admin());
drop policy if exists "admin: edit" on public.comments;
create policy "admin: edit" on public.comments for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin: delete" on public.comments;
create policy "admin: delete" on public.comments for delete to authenticated using (public.is_admin());

drop policy if exists "signed in: read" on public.posts;
create policy "signed in: read" on public.posts for select to authenticated using (hidden = false or public.is_admin());
drop policy if exists "signed in: add" on public.posts;
create policy "signed in: add" on public.posts for insert to authenticated with check (hidden = false or public.is_admin());
drop policy if exists "admin: edit" on public.posts;
create policy "admin: edit" on public.posts for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin: delete" on public.posts;
create policy "admin: delete" on public.posts for delete to authenticated using (public.is_admin());

-- Pictures: signed-in friends can upload; the admin can delete them (when a post is deleted).
drop policy if exists "signed in: upload art" on storage.objects;
create policy "signed in: upload art" on storage.objects for insert to authenticated with check (bucket_id = 'art');
drop policy if exists "admin: see art" on storage.objects;
create policy "admin: see art" on storage.objects for select to authenticated using (bucket_id = 'art' and public.is_admin());
drop policy if exists "admin: delete art" on storage.objects;
create policy "admin: delete art" on storage.objects for delete to authenticated using (bucket_id = 'art' and public.is_admin());

-- LAST STEP, after you've made your own account on the page (Friends tab > make an account):
-- put your email between the quotes and run just this line to make yourself the admin.
-- insert into public.admins (user_id) select id from auth.users where email = 'YOUR-EMAIL-HERE';
