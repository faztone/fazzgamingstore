-- Run in the Supabase SQL Editor before enabling customer comments.
create table if not exists public.customer_comments (
  id uuid primary key default gen_random_uuid(),
  post_id text not null check (char_length(btrim(post_id)) between 1 and 100),
  author text not null check (char_length(btrim(author)) between 1 and 60),
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists customer_comments_post_created_idx
  on public.customer_comments (post_id, created_at desc);

alter table public.customer_comments enable row level security;

revoke all on public.customer_comments from anon, authenticated;
grant select on public.customer_comments to anon, authenticated;
grant insert (post_id, author, body) on public.customer_comments to anon, authenticated;

drop policy if exists "Read customer comments" on public.customer_comments;
create policy "Read customer comments" on public.customer_comments
  for select to anon, authenticated using (true);

drop policy if exists "Submit customer comments" on public.customer_comments;
create policy "Submit customer comments" on public.customer_comments
  for insert to anon, authenticated
  with check (
    char_length(btrim(post_id)) between 1 and 100
    and char_length(btrim(author)) between 1 and 60
    and char_length(btrim(body)) between 1 and 1000
  );
