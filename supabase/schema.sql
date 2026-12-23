-- ============================================================================
-- LinkBio (Linktree-style) — Supabase Schema, RLS, RPC & Storage Policies
-- Run this script in the Supabase SQL Editor (Dashboard > SQL Editor).
-- ============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text not null default '',
  bio text not null default '',
  avatar_url text,
  banner_url text,
  theme_preset text not null default 'violet',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  constraint profiles_display_name_length check (char_length(display_name) <= 80),
  constraint profiles_bio_length check (char_length(bio) <= 240),
  constraint profiles_theme_preset_valid check (
    theme_preset in ('violet', 'emerald', 'sunset', 'ocean', 'mono')
  )
);

create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  url text not null,
  position integer not null default 0,
  is_active boolean not null default true,
  clicks bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint links_title_length check (char_length(title) between 1 and 80),
  constraint links_url_protocol check (url ~* '^https?://'),
  constraint links_clicks_non_negative check (clicks >= 0)
);

-- Ensure required columns exist if tables were created previously
alter table public.profiles
  add column if not exists display_name text not null default '',
  add column if not exists bio text not null default '',
  add column if not exists avatar_url text,
  add column if not exists banner_url text,
  add column if not exists theme_preset text not null default 'violet',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.links
  add column if not exists user_id uuid references public.profiles(id) on delete cascade,
  add column if not exists title text not null default '',
  add column if not exists url text not null default 'https://example.com',
  add column if not exists position integer not null default 0,
  add column if not exists is_active boolean not null default true,
  add column if not exists clicks bigint not null default 0,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists links_user_id_position_idx
  on public.links (user_id, position asc, created_at asc);

create index if not exists profiles_username_idx
  on public.profiles (lower(username));

-- ----------------------------------------------------------------------------
-- 2. Triggers (updated_at & auto-create profile on signup)
-- ----------------------------------------------------------------------------

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_links_updated_at on public.links;
create trigger set_links_updated_at
  before update on public.links
  for each row execute function public.handle_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_base text;
  candidate text;
  suffix integer := 0;
  initial_name text;
begin
  raw_base := coalesce(
    new.raw_user_meta_data ->> 'username',
    split_part(coalesce(new.email, 'user'), '@', 1)
  );

  -- Sanitize to lowercase [a-z0-9_-]
  raw_base := lower(regexp_replace(raw_base, '[^a-zA-Z0-9_-]', '', 'g'));
  raw_base := regexp_replace(raw_base, '^[^a-z0-9]+', '');

  if char_length(raw_base) < 3 then
    raw_base := 'user_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  raw_base := left(raw_base, 24);
  candidate := raw_base;

  while exists (select 1 from public.profiles where username = candidate) loop
    suffix := suffix + 1;
    candidate := left(raw_base, 24) || suffix::text;
  end loop;

  initial_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    candidate
  );

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    candidate,
    left(initial_name, 80),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS) & Grants
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant insert, update on table public.profiles to authenticated;
grant select on table public.links to anon, authenticated;
grant insert, update, delete on table public.links to authenticated;

alter table public.profiles enable row level security;
alter table public.links enable row level security;

-- Profiles policies
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Links policies
drop policy if exists "Active links are viewable by everyone or owner" on public.links;
create policy "Active links are viewable by everyone or owner"
  on public.links for select
  using (is_active = true or auth.uid() = user_id);

drop policy if exists "Users can create their own links" on public.links;
create policy "Users can create their own links"
  on public.links for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own links" on public.links;
create policy "Users can update their own links"
  on public.links for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own links" on public.links;
create policy "Users can delete their own links"
  on public.links for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Atomic Click Counter RPC (used by /r/[linkId] Route Handler)
-- ----------------------------------------------------------------------------

create or replace function public.increment_link_clicks(target_link_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  destination_url text;
begin
  update public.links
  set clicks = clicks + 1
  where id = target_link_id
    and is_active = true
  returning url into destination_url;

  return destination_url;
end;
$$;

revoke all on function public.increment_link_clicks(uuid) from public;
grant execute on function public.increment_link_clicks(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Storage Bucket & Policies (avatars)
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152, -- 2 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "Avatar images are publicly accessible" on storage.objects;
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update their own avatar" on storage.objects;
create policy "Users can update their own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
