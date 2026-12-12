create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'artiste' check (role in ('artiste','commerce','admin')),
  created_at timestamptz default now()
);

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  owner uuid references auth.users(id) on delete set null,
  title text not null,
  artist_name text,
  discipline text default 'Musique & audio',
  origin_region text default 'Gabon · Afrique centrale',
  community text,
  cultural_status text not null default 'individuelle'
    check (cultural_status in ('individuelle','collective','inspiree_tradition','tradition_communautaire')),
  license_type text default 'commerciale',
  splits jsonb not null default '{"a":40,"b":30,"p":20,"c":10}',
  duration int default 180,
  sha256 text not null,
  certificate_no text unique not null,
  file_path text,
  is_public boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.plays (
  id bigint generated always as identity primary key,
  work_id uuid references public.works(id) on delete cascade,
  venue uuid references auth.users(id),
  venue_name text default 'Visiteur public',
  seconds int not null check (seconds between 1 and 600),
  played_at timestamptz default now()
);

create or replace function public.is_admin() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,display_name,role) values (
    new.id, new.raw_user_meta_data->>'name',
    case when new.raw_user_meta_data->>'role' in ('artiste','commerce') then new.raw_user_meta_data->>'role' else 'artiste' end
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table profiles enable row level security;
alter table works enable row level security;
alter table plays enable row level security;

create policy "catalogue public: lecture ouverte" on works for select using (is_public = true or owner = auth.uid() or is_admin());
create policy "œuvres: dépôt connecté" on works for insert to authenticated with check (owner = auth.uid());
create policy "œuvres: modif propriétaire ou admin" on works for update using (owner = auth.uid() or is_admin());
create policy "profil: lecture soi-même ou admin" on profiles for select using (id = auth.uid() or is_admin());
create policy "écoutes: insertion publique" on plays for insert with check (true);
create policy "écoutes: lecture ouverte" on plays for select using (true);
