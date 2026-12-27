-- COSMORA Observatory Schema & Row Level Security Migration
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists pgcrypto;

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text check (username is null or char_length(username) between 2 and 48),
  avatar_url text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved Celestial Objects
create table if not exists public.saved_objects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  object_type text not null check (object_type in ('star', 'planet', 'moon')),
  object_slug text not null check (char_length(object_slug) between 1 and 64),
  created_at timestamptz not null default now(),
  constraint saved_objects_user_object_unique unique (user_id, object_type, object_slug)
);

create index if not exists idx_saved_objects_user_id on public.saved_objects(user_id);

-- 3. Saved Missions
create table if not exists public.saved_missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mission_slug text not null check (char_length(mission_slug) between 1 and 64),
  created_at timestamptz not null default now(),
  constraint saved_missions_user_mission_unique unique (user_id, mission_slug)
);

create index if not exists idx_saved_missions_user_id on public.saved_missions(user_id);

-- 4. Exploration History
create table if not exists public.exploration_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  object_type text not null check (object_type in ('star', 'planet', 'moon')),
  object_slug text not null check (char_length(object_slug) between 1 and 64),
  first_explored_at timestamptz not null default now(),
  last_explored_at timestamptz not null default now(),
  visit_count integer not null default 1 check (visit_count >= 1),
  constraint exploration_history_user_object_unique unique (user_id, object_type, object_slug)
);

create index if not exists idx_exploration_history_user_id on public.exploration_history(user_id);

-- 5. Observation Notes
create table if not exists public.observation_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  object_type text not null check (object_type in ('star', 'planet', 'moon')),
  object_slug text not null check (char_length(object_slug) between 1 and 64),
  title text not null check (char_length(trim(title)) between 1 and 120),
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_observation_notes_user_id on public.observation_notes(user_id);

-- 6. User Achievements (read-only for users; awarded via server-verified RPC)
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_slug text not null check (char_length(achievement_slug) between 1 and 64),
  earned_at timestamptz not null default now(),
  constraint user_achievements_user_slug_unique unique (user_id, achievement_slug)
);

create index if not exists idx_user_achievements_user_id on public.user_achievements(user_id);

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_observation_notes_updated_at on public.observation_notes;
create trigger trg_observation_notes_updated_at
  before update on public.observation_notes
  for each row execute function public.set_updated_at();

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Server-verified achievement evaluation based on persisted activity
create or replace function public.sync_my_achievements()
returns setof public.user_achievements
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_explored_total integer := 0;
  v_explored_planets integer := 0;
  v_saved_missions integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select count(*) into v_explored_total
  from public.exploration_history
  where user_id = v_user_id;

  select count(*) into v_explored_planets
  from public.exploration_history
  where user_id = v_user_id
    and object_type = 'planet';

  select count(*) into v_saved_missions
  from public.saved_missions
  where user_id = v_user_id;

  if v_explored_total >= 1 then
    insert into public.user_achievements (user_id, achievement_slug)
    values (v_user_id, 'first-discovery')
    on conflict (user_id, achievement_slug) do nothing;
  end if;

  if v_explored_planets >= 3 then
    insert into public.user_achievements (user_id, achievement_slug)
    values (v_user_id, 'planet-explorer')
    on conflict (user_id, achievement_slug) do nothing;
  end if;

  if v_explored_planets >= 8 then
    insert into public.user_achievements (user_id, achievement_slug)
    values (v_user_id, 'solar-system-explorer')
    on conflict (user_id, achievement_slug) do nothing;
  end if;

  if v_saved_missions >= 3 then
    insert into public.user_achievements (user_id, achievement_slug)
    values (v_user_id, 'mission-collector')
    on conflict (user_id, achievement_slug) do nothing;
  end if;

  return query
  select * from public.user_achievements
  where user_id = v_user_id
  order by earned_at asc;
end;
$$;

-- Enable Row Level Security on every user-owned table
alter table public.profiles enable row level security;
alter table public.saved_objects enable row level security;
alter table public.saved_missions enable row level security;
alter table public.exploration_history enable row level security;
alter table public.observation_notes enable row level security;
alter table public.user_achievements enable row level security;

-- Revoke broad default privileges from anon and authenticated
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.saved_objects from anon, authenticated;
revoke all on table public.saved_missions from anon, authenticated;
revoke all on table public.exploration_history from anon, authenticated;
revoke all on table public.observation_notes from anon, authenticated;
revoke all on table public.user_achievements from anon, authenticated;

-- Grant minimum required privileges to authenticated users only
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, delete on table public.saved_objects to authenticated;
grant select, insert, delete on table public.saved_missions to authenticated;
grant select, insert, update on table public.exploration_history to authenticated;
grant select, insert, update, delete on table public.observation_notes to authenticated;
grant select on table public.user_achievements to authenticated;
grant execute on function public.sync_my_achievements() to authenticated;

-- RLS Policies: Profiles
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- RLS Policies: Saved Objects
create policy "saved_objects_select_own"
  on public.saved_objects for select to authenticated
  using (auth.uid() = user_id);

create policy "saved_objects_insert_own"
  on public.saved_objects for insert to authenticated
  with check (auth.uid() = user_id);

create policy "saved_objects_delete_own"
  on public.saved_objects for delete to authenticated
  using (auth.uid() = user_id);

-- RLS Policies: Saved Missions
create policy "saved_missions_select_own"
  on public.saved_missions for select to authenticated
  using (auth.uid() = user_id);

create policy "saved_missions_insert_own"
  on public.saved_missions for insert to authenticated
  with check (auth.uid() = user_id);

create policy "saved_missions_delete_own"
  on public.saved_missions for delete to authenticated
  using (auth.uid() = user_id);

-- RLS Policies: Exploration History
create policy "exploration_history_select_own"
  on public.exploration_history for select to authenticated
  using (auth.uid() = user_id);

create policy "exploration_history_insert_own"
  on public.exploration_history for insert to authenticated
  with check (auth.uid() = user_id);

create policy "exploration_history_update_own"
  on public.exploration_history for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- RLS Policies: Observation Notes
create policy "observation_notes_select_own"
  on public.observation_notes for select to authenticated
  using (auth.uid() = user_id);

create policy "observation_notes_insert_own"
  on public.observation_notes for insert to authenticated
  with check (auth.uid() = user_id);

create policy "observation_notes_update_own"
  on public.observation_notes for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "observation_notes_delete_own"
  on public.observation_notes for delete to authenticated
  using (auth.uid() = user_id);

-- RLS Policies: User Achievements (select only)
create policy "user_achievements_select_own"
  on public.user_achievements for select to authenticated
  using (auth.uid() = user_id);
