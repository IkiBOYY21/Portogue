  -- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Tabel utama untuk menyimpan seluruh konten portofolio dalam format JSONB
create table if not exists public.portfolio_content (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Berikan izin akses tabel ke role anon & authenticated
grant usage on schema public to anon, authenticated;
grant select on table public.portfolio_content to anon, authenticated;
grant insert, update on table public.portfolio_content to authenticated;

-- 3. Aktifkan Row Level Security (RLS)
alter table public.portfolio_content enable row level security;

-- 3. Izinkan semua pengunjung (anon & authenticated) membaca konten portofolio
drop policy if exists "Public can read portfolio content" on public.portfolio_content;
create policy "Public can read portfolio content"
  on public.portfolio_content
  for select
  using (true);

-- 4. Hanya admin yang sudah login (Supabase Auth) yang boleh menambah/mengubah konten
drop policy if exists "Authenticated admin can insert portfolio content" on public.portfolio_content;
create policy "Authenticated admin can insert portfolio content"
  on public.portfolio_content
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated admin can update portfolio content" on public.portfolio_content;
create policy "Authenticated admin can update portfolio content"
  on public.portfolio_content
  for update
  to authenticated
  using (true)
  with check (true);
