-- COSMORA Cosmic Frontier Schema & Row Level Security Migration
-- Run after 20261226000001_cosmora_observatory_schema.sql

create extension if not exists pgcrypto;

-- 1. Frontier Player Stats (one summary row per user)
create table if not exists public.frontier_player_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_flight_sessions integer not null default 0 check (total_flight_sessions >= 0),
  total_interactions integer not null default 0 check (total_interactions >= 0),
  total_game_damage_points bigint not null default 0 check (total_game_damage_points >= 0),
  objects_transformed integer not null default 0 check (objects_transformed >= 0),
  planets_transformed integer not null default 0 check (planets_transformed >= 0),
  stars_transformed integer not null default 0 check (stars_transformed >= 0),
  asteroids_split integer not null default 0 check (asteroids_split >= 0),
  regions_discovered integer not null default 0 check (regions_discovered >= 0),
  distance_travelled_game_units numeric not null default 0 check (distance_travelled_game_units >= 0),
  updated_at timestamptz not null default now()
);

-- 2. Frontier Discoveries
create table if not exists public.frontier_discoveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  region_seed text not null check (char_length(region_seed) between 1 and 80),
  region_name text not null check (char_length(region_name) between 1 and 120),
  object_type text not null check (
    object_type in (
      'planet', 'moon', 'dwarf-planet', 'asteroid', 'comet',
      'star', 'nebula', 'galaxy-cluster', 'crystal-formation', 'region'
    )
  ),
  object_slug text not null check (char_length(object_slug) between 1 and 100),
  discovered_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint frontier_discoveries_user_unique unique (user_id, region_seed, object_slug)
);

create index if not exists idx_frontier_discoveries_user_id on public.frontier_discoveries(user_id);

-- 3. Frontier Interaction Events
create table if not exists public.frontier_interaction_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  region_seed text not null check (char_length(region_seed) between 1 and 80),
  object_type text not null check (
    object_type in (
      'planet', 'moon', 'dwarf-planet', 'asteroid', 'comet',
      'star', 'nebula', 'galaxy-cluster', 'crystal-formation'
    )
  ),
  object_slug text not null check (char_length(object_slug) between 1 and 100),
  interaction_points integer not null check (interaction_points between 1 and 200),
  event_type text not null check (event_type in ('cosmic_pulse', 'transformation_complete')),
  created_at timestamptz not null default now()
);

create index if not exists idx_frontier_events_user_id on public.frontier_interaction_events(user_id);

-- 4. Frontier Target States
create table if not exists public.frontier_target_states (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  region_seed text not null check (char_length(region_seed) between 1 and 80),
  object_slug text not null check (char_length(object_slug) between 1 and 100),
  integrity_points integer not null check (integrity_points >= 0),
  transformation_completed boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint frontier_target_states_user_target_unique unique (user_id, region_seed, object_slug)
);

create index if not exists idx_frontier_target_states_user_id on public.frontier_target_states(user_id);

-- 5. Frontier Flight Sessions
create table if not exists public.frontier_flight_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  region_seed text not null check (char_length(region_seed) between 1 and 80),
  started_at timestamptz not null default now(),
  ended_at timestamptz null,
  distance_travelled_game_units numeric not null default 0 check (distance_travelled_game_units >= 0),
  discoveries_count integer not null default 0 check (discoveries_count >= 0)
);

create index if not exists idx_frontier_sessions_user_id on public.frontier_flight_sessions(user_id);

-- Server-side validated RPC for Cosmic Pulse interactions (prevents duplicate transformation awards)
create or replace function public.record_frontier_pulse(
  p_region_seed text,
  p_object_type text,
  p_object_slug text,
  p_max_integrity integer,
  p_points integer
)
returns table (
  integrity_points integer,
  transformation_completed boolean,
  newly_transformed boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_curr_integrity integer;
  v_curr_completed boolean;
  v_next_integrity integer;
  v_now_completed boolean;
  v_newly_transformed boolean := false;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_points < 1 or p_points > 100 or p_max_integrity < 1 or p_max_integrity > 500 then
    raise exception 'Invalid game point values';
  end if;

  if p_object_type not in (
    'planet', 'moon', 'dwarf-planet', 'asteroid', 'comet',
    'star', 'nebula', 'galaxy-cluster', 'crystal-formation'
  ) then
    raise exception 'Invalid object type';
  end if;

  insert into public.frontier_player_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  insert into public.frontier_target_states (
    user_id, region_seed, object_slug, integrity_points, transformation_completed
  )
  values (
    v_user_id, p_region_seed, p_object_slug, p_max_integrity, false
  )
  on conflict (user_id, region_seed, object_slug) do nothing;

  select t.integrity_points, t.transformation_completed
  into v_curr_integrity, v_curr_completed
  from public.frontier_target_states t
  where t.user_id = v_user_id
    and t.region_seed = p_region_seed
    and t.object_slug = p_object_slug
  for update;

  if v_curr_completed then
    return query select v_curr_integrity, true, false;
    return;
  end if;

  v_next_integrity := greatest(0, v_curr_integrity - p_points);
  v_now_completed := (v_next_integrity = 0);
  v_newly_transformed := v_now_completed;

  update public.frontier_target_states
  set integrity_points = v_next_integrity,
      transformation_completed = v_now_completed,
      updated_at = now()
  where user_id = v_user_id
    and region_seed = p_region_seed
    and object_slug = p_object_slug;

  insert into public.frontier_interaction_events (
    user_id, region_seed, object_type, object_slug, interaction_points, event_type
  )
  values (
    v_user_id,
    p_region_seed,
    p_object_type,
    p_object_slug,
    p_points,
    case when v_newly_transformed then 'transformation_complete' else 'cosmic_pulse' end
  );

  update public.frontier_player_stats
  set total_interactions = total_interactions + 1,
      total_game_damage_points = total_game_damage_points + p_points,
      objects_transformed = objects_transformed + case when v_newly_transformed then 1 else 0 end,
      planets_transformed = planets_transformed + case when v_newly_transformed and p_object_type = 'planet' then 1 else 0 end,
      stars_transformed = stars_transformed + case when v_newly_transformed and p_object_type = 'star' then 1 else 0 end,
      asteroids_split = asteroids_split + case when v_newly_transformed and p_object_type = 'asteroid' then 1 else 0 end,
      updated_at = now()
  where user_id = v_user_id;

  return query select v_next_integrity, v_now_completed, v_newly_transformed;
end;
$$;

-- Server-side RPC for recording discovery + distance safely
create or replace function public.record_frontier_discovery(
  p_region_seed text,
  p_region_name text,
  p_object_type text,
  p_object_slug text,
  p_metadata jsonb default '{}'::jsonb
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted boolean := false;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.frontier_player_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  insert into public.frontier_discoveries (
    user_id, region_seed, region_name, object_type, object_slug, metadata
  )
  values (
    v_user_id, p_region_seed, p_region_name, p_object_type, p_object_slug, coalesce(p_metadata, '{}'::jsonb)
  )
  on conflict (user_id, region_seed, object_slug) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted and p_object_type = 'region' then
    update public.frontier_player_stats
    set regions_discovered = regions_discovered + 1,
        updated_at = now()
    where user_id = v_user_id;
  end if;

  return v_inserted;
end;
$$;

-- Server-side RPC for starting a flight session and incrementing total_flight_sessions
create or replace function public.start_frontier_session(
  p_region_seed text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_session_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.frontier_player_stats (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  insert into public.frontier_flight_sessions (user_id, region_seed)
  values (v_user_id, coalesce(nullif(trim(p_region_seed), ''), 'sector_0_0_0'))
  returning id into v_session_id;

  update public.frontier_player_stats
  set total_flight_sessions = total_flight_sessions + 1,
      updated_at = now()
  where user_id = v_user_id;

  return v_session_id;
end;
$$;

-- Server-side RPC for syncing distance travelled safely without client-supplied totals
create or replace function public.sync_frontier_session_progress(
  p_session_id uuid,
  p_distance_delta numeric,
  p_end_session boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_updated integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_distance_delta < 0 or p_distance_delta > 50000 then
    raise exception 'Invalid distance delta';
  end if;

  update public.frontier_flight_sessions
  set distance_travelled_game_units = distance_travelled_game_units + p_distance_delta,
      ended_at = case when p_end_session then now() else ended_at end
  where id = p_session_id
    and user_id = v_user_id;

  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    return;
  end if;

  if p_distance_delta > 0 then
    update public.frontier_player_stats
    set distance_travelled_game_units = distance_travelled_game_units + p_distance_delta,
        updated_at = now()
    where user_id = v_user_id;
  end if;
end;
$$;

-- Enable RLS on every Frontier table
alter table public.frontier_player_stats enable row level security;
alter table public.frontier_discoveries enable row level security;
alter table public.frontier_interaction_events enable row level security;
alter table public.frontier_target_states enable row level security;
alter table public.frontier_flight_sessions enable row level security;

-- Revoke broad default privileges
revoke all on table public.frontier_player_stats from anon, authenticated;
revoke all on table public.frontier_discoveries from anon, authenticated;
revoke all on table public.frontier_interaction_events from anon, authenticated;
revoke all on table public.frontier_target_states from anon, authenticated;
revoke all on table public.frontier_flight_sessions from anon, authenticated;

-- Grant minimum required privileges to authenticated users
grant select, insert, update on table public.frontier_player_stats to authenticated;
grant select, insert on table public.frontier_discoveries to authenticated;
grant select on table public.frontier_interaction_events to authenticated;
grant select, delete on table public.frontier_target_states to authenticated;
grant select, insert, update on table public.frontier_flight_sessions to authenticated;
grant execute on function public.record_frontier_pulse(text, text, text, integer, integer) to authenticated;
grant execute on function public.record_frontier_discovery(text, text, text, text, jsonb) to authenticated;
grant execute on function public.start_frontier_session(text) to authenticated;
grant execute on function public.sync_frontier_session_progress(uuid, numeric, boolean) to authenticated;

-- Owner-only RLS policies
create policy "frontier_stats_select_own"
  on public.frontier_player_stats for select to authenticated
  using (auth.uid() = user_id);

create policy "frontier_stats_insert_own"
  on public.frontier_player_stats for insert to authenticated
  with check (auth.uid() = user_id);

create policy "frontier_stats_update_own"
  on public.frontier_player_stats for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "frontier_discoveries_select_own"
  on public.frontier_discoveries for select to authenticated
  using (auth.uid() = user_id);

create policy "frontier_discoveries_insert_own"
  on public.frontier_discoveries for insert to authenticated
  with check (auth.uid() = user_id);

create policy "frontier_events_select_own"
  on public.frontier_interaction_events for select to authenticated
  using (auth.uid() = user_id);

create policy "frontier_target_states_select_own"
  on public.frontier_target_states for select to authenticated
  using (auth.uid() = user_id);

create policy "frontier_target_states_delete_own"
  on public.frontier_target_states for delete to authenticated
  using (auth.uid() = user_id);

create policy "frontier_sessions_select_own"
  on public.frontier_flight_sessions for select to authenticated
  using (auth.uid() = user_id);

create policy "frontier_sessions_insert_own"
  on public.frontier_flight_sessions for insert to authenticated
  with check (auth.uid() = user_id);

create policy "frontier_sessions_update_own"
  on public.frontier_flight_sessions for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
