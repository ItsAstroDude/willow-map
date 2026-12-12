-- Admin editing on the page. Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Do these two things FIRST, in the Supabase dashboard:
--   1. Authentication > Users > Add user > Create new user. Use your email and a strong password,
--      and tick "Auto Confirm User". This is the account you sign in with on the page.
--   2. Authentication > Sign In / Providers: turn OFF "Allow new users to sign up".
-- Then run this. The last line makes every account that exists right now an admin, so only run it
-- while yours is the only one. To add another admin later, run that line again.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;   -- no policies: the page can't read or change it

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- Signed-in users: admins see and change everything; anyone else signed in acts like a visitor.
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

-- Pictures: admins can delete them (when a post is deleted), and can still upload.
drop policy if exists "admin: delete art" on storage.objects;
create policy "admin: delete art" on storage.objects for delete to authenticated using (bucket_id = 'art' and public.is_admin());
drop policy if exists "admin: see art" on storage.objects;
create policy "admin: see art" on storage.objects for select to authenticated using (bucket_id = 'art' and public.is_admin());
drop policy if exists "signed in: upload art" on storage.objects;
create policy "signed in: upload art" on storage.objects for insert to authenticated with check (bucket_id = 'art');

-- Make the account(s) that exist right now admins.
insert into public.admins (user_id) select id from auth.users on conflict do nothing;
