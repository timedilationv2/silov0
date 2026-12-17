-- Run once in a new Supabase project. No writer is granted by default.
begin;
create table public.silov_authors (id uuid primary key references auth.users on delete cascade);
alter table public.silov_authors enable row level security;
revoke all on public.silov_authors from public, anon, authenticated;
create function public.silov_can_write() returns boolean language sql stable security definer
set search_path = '' as $$
 select exists(select 1 from public.silov_authors where id=auth.uid())
$$;
revoke all on function public.silov_can_write() from public,anon;
grant execute on function public.silov_can_write() to authenticated;
create table public.silov_posts (
 id uuid primary key, author uuid not null references public.silov_authors(id),
 content jsonb not null check (jsonb_typeof(content)='object' and octet_length(content::text)<3000000),
 created_at timestamptz not null default now()
);
alter table public.silov_posts enable row level security;
revoke all on public.silov_posts from public,anon,authenticated;
grant select on public.silov_posts to anon,authenticated;
grant insert,update,delete on public.silov_posts to authenticated;
create policy readers on public.silov_posts for select using(true);
create policy writers on public.silov_posts for all to authenticated
 using(author=auth.uid() and public.silov_can_write())
 with check(author=auth.uid() and public.silov_can_write());
commit;
