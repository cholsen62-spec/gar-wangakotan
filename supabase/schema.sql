-- Schéma PostgreSQL / Supabase pour GAR — Global Artist Rights · Ngomo
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  artist_name text not null,
  country text default 'Gabon',
  payout_channel text,
  payout_account text,
  created_at timestamptz not null default now()
);

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  artist_display text not null,
  genre text not null default 'Afro-Soul',
  audio_storage_path text not null,
  sha256_hash text not null unique,
  certificate_code text not null unique,
  server_timestamp timestamptz not null default now(),
  status text not null default 'published' check (status in ('draft', 'published', 'archived'))
);

create table if not exists public.work_splits (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  role text not null check (role in ('author', 'composer', 'producer')),
  user_id uuid references public.profiles(id),
  percentage numeric(5,2) not null check (percentage >= 0 and percentage <= 100)
);

create table if not exists public.plays (
  id bigint generated always as identity primary key,
  work_id uuid not null references public.works(id) on delete cascade,
  country_code text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.works enable row level security;
alter table public.work_splits enable row level security;
alter table public.plays enable row level security;

create policy "Lecture publique des œuvres" on public.works for select using (status = 'published' or auth.uid() = owner_id);
create policy "Gestion par le propriétaire" on public.works for all using (auth.uid() = owner_id);