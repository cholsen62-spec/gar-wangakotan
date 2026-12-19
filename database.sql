-- 1. Table des profils artistes & créateurs
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  stage_name text,
  country text,
  role text default 'listener' check (role in ('listener', 'artist', 'creator', 'admin')),
  is_verified boolean default false,
  created_at timestamptz default now()
);

-- 2. Table des titres musicaux
create table if not exists public.tracks (
  id bigserial primary key,
  title text not null,
  artist_name text not null,
  country text not null,
  genre text,
  audio_url text,
  cover_url text,
  plays_count bigint default 0,
  created_at timestamptz default now()
);

-- 3. Table des dépôts & empreintes SHA-256
create table if not exists public.works_deposits (
  id bigserial primary key,
  owner_id uuid references auth.users(id) on delete set null,
  title text not null,
  artist_name text not null,
  country text not null,
  sha256_hash text not null unique,
  created_at timestamptz default now()
);

-- 4. Sécurité RLS (Row Level Security)
alter table public.profiles enable row level security;
alter table public.tracks enable row level security;
alter table public.works_deposits enable row level security;

create policy "Lecture publique des titres" on public.tracks for select using (true);
create policy "Lecture publique des certificats" on public.works_deposits for select using (true);
create policy "Insertion certificat utilisateur" on public.works_deposits for insert with check (true);
create policy "Lecture propre profil" on public.profiles for select using (auth.uid() = id);
create policy "Mise a jour propre profil" on public.profiles for update using (auth.uid() = id);
