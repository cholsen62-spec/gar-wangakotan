-- 1. TABLE PROFILS UTILISATEURS
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'client' check (role in ('client', 'artist', 'ceo')),
  plan text not null default 'free' check (plan in ('free', 'plus', 'creator')),
  stripe_customer_id text,
  subscription_status text default 'inactive',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Lecture profil personnel"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Mise à jour profil personnel"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Création automatique du profil à l'inscription
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. TABLE CATALOGUE MÉDIAS (AUDIO, VIDÉO, CLIPS)
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  artist text not null,
  media_type text not null check (media_type in ('audio', 'video')),
  category text not null default 'Musique',
  storage_path text not null,
  public_url text not null,
  cover_url text default 'IMG_1894.jpeg',
  sha256 text not null,
  is_premium boolean not null default false,
  created_at timestamptz default now()
);

alter table public.media_items enable row level security;

create policy "Lecture catalogue public ou abonné"
  on public.media_items for select
  using (
    is_premium = false
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.plan in ('plus', 'creator')
    )
    or owner_id = auth.uid()
  );

create policy "Ajout média par utilisateur connecté"
  on public.media_items for insert
  with check (auth.uid() = owner_id);

create policy "Suppression par propriétaire"
  on public.media_items for delete
  using (auth.uid() = owner_id);

-- 3. POLITIQUES STORAGE (BUCKET 'media')
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "Lecture publique fichiers media"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "Upload authentifié vers media"
  on storage.objects for insert
  with check (bucket_id = 'media' and auth.role() = 'authenticated');