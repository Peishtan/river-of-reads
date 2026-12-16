-- Tie-Up: lets each reader save their own books of the year.
-- Safe to run more than once. It adds one table and changes no existing data.

create table if not exists public.tie_up_picks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  year integer not null check (year between 1000 and 9999),
  kind text not null check (kind in ('fiction', 'true')),
  book_id uuid not null references public.books (id) on delete cascade,
  note text check (char_length(note) <= 110),
  created_at timestamptz not null default now(),
  unique (user_id, year, kind)
);
create index if not exists tie_up_picks_book_idx on public.tie_up_picks (book_id);

alter table public.tie_up_picks enable row level security;
revoke all on public.tie_up_picks from anon, authenticated;
grant select on public.tie_up_picks to anon;
grant select, insert, update, delete on public.tie_up_picks to authenticated;

-- Visitors see only the demo owner's picks, like the books policy
drop policy if exists "Anyone can read tie-up picks for demo" on public.tie_up_picks;
create policy "Anyone can read tie-up picks for demo" on public.tie_up_picks
  for select to anon using (user_id = '929036ef-bf68-47c3-8a96-0ed8381a6104'::uuid);

-- Signed-in readers see and change only their own, and can only pick their own books
drop policy if exists "Users manage own tie-up picks" on public.tie_up_picks;
create policy "Users manage own tie-up picks" on public.tie_up_picks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.books b where b.id = book_id and b.user_id = (select auth.uid()))
  );

-- Peishan's 2026 picks
insert into public.tie_up_picks (user_id, year, kind, book_id, note)
select distinct on (p.kind) b.user_id, 2026, p.kind, b.id, p.note
from (values
  ('fiction', 'Yesteryear%', 'A tradwife influencer wakes up with no electricity, really living the life she’s been selling.'),
  ('true', 'Family of Spies%', 'She finds out her own family spied for Japan before Pearl Harbor.')
) as p (kind, title, note)
join public.books b on b.title ilike p.title
  and b.user_id = '929036ef-bf68-47c3-8a96-0ed8381a6104'::uuid
  and b.date_read >= '2026-01-01' and b.date_read < '2027-01-01'
order by p.kind, b.date_read desc
on conflict (user_id, year, kind) do nothing;

-- Should return two rows: Yesteryear and Family of Spies
select p.kind, b.title, p.note from public.tie_up_picks p join public.books b on b.id = p.book_id where p.year = 2026;