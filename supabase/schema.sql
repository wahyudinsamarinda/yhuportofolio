-- ============================================================================
-- PortfolioCraft — Supabase PostgreSQL Schema & Row Level Security Policies
-- Reference SQL (Execute in Supabase SQL Editor when switching from Demo Mode)
-- ============================================================================

-- 1. Daftar Admin (Single-Owner Security)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2. Profil Utama (Singleton: hanya 1 baris id = 1)
create table if not exists public.profile (
  id smallint primary key default 1 check (id = 1),
  full_name text not null,
  role_id text not null,
  role_en text not null,
  headline_id text not null,
  headline_en text not null,
  subheadline_id text not null default '',
  subheadline_en text not null default '',
  bio_id text not null,
  bio_en text not null,
  avatar_url text,
  avatar_path text,
  is_available boolean default true,
  location text default '',
  email text,
  whatsapp text,
  github_url text,
  linkedin_url text,
  cv_url text,
  updated_at timestamptz default now()
);

-- 3. Kartu DISEMATKAN (Layanan / Keunggulan Bernomor Biru)
create table if not exists public.pinned_items (
  id uuid primary key default gen_random_uuid(),
  sort_order int not null default 1,
  title_id text not null,
  title_en text not null,
  desc_id text not null,
  desc_en text not null
);

-- 4. Proyek Portofolio (Scroll Snap Carousel & Bottom Sheet Detail)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sort_order int not null default 1,
  category text not null default 'web',
  is_featured boolean default true,
  is_published boolean default true,
  cover_url text,
  cover_path text,
  cover_variant text not null default 'fintech',
  title_id text not null,
  title_en text not null,
  summary_id text not null,
  summary_en text not null,
  case_study_id text,
  case_study_en text,
  metrics_id text,
  metrics_en text,
  tech_stack text[] default '{}',
  live_url text,
  repo_url text,
  created_at timestamptz default now()
);

-- 5. Feed Update / Testimoni (Swipe to Dismiss)
create table if not exists public.updates_feed (
  id uuid primary key default gen_random_uuid(),
  badge_type text default 'update',
  author_name text,
  author_role text default '',
  content_id text not null,
  content_en text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 6. Pesan Masuk dari Quick Message Bar
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_contact text not null,
  body text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- Aktifkan Row Level Security di semua tabel
alter table public.profile enable row level security;
alter table public.pinned_items enable row level security;
alter table public.projects enable row level security;
alter table public.updates_feed enable row level security;
alter table public.messages enable row level security;

-- Kebijakan Baca Publik
create policy "public_read_profile" on public.profile for select using (true);
create policy "public_read_pinned" on public.pinned_items for select using (true);
create policy "public_read_projects" on public.projects for select using (is_published = true or public.is_admin());
create policy "public_read_updates" on public.updates_feed for select using (is_active = true or public.is_admin());

-- Pesan: pengunjung hanya boleh mengirim (tidak bisa membaca pesan klien lain)
create policy "public_insert_messages" on public.messages for insert with check (true);

-- Kebijakan Kelola Penuh Khusus Admin Pemilik
create policy "admin_all_profile" on public.profile for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_all_pinned" on public.pinned_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_all_projects" on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_all_updates" on public.updates_feed for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_all_messages" on public.messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ============================================================================
-- Storage Buckets (avatars & projects):
-- 1. Create public buckets named "avatars" and "projects" in Supabase Storage.
-- 2. Storage policies:
--    - SELECT: public read
--    - INSERT / UPDATE / DELETE: authenticated with public.is_admin() = true
-- ============================================================================
