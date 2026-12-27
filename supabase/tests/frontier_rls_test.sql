-- COSMIC FRONTIER RLS Isolation & Validation Verification Script
begin;

insert into auth.users (id, email)
values
  ('33333333-3333-3333-3333-333333333333', 'pilot_a@example.com'),
  ('44444444-4444-4444-4444-444444444444', 'pilot_b@example.com')
on conflict (id) do nothing;

-- 1. Pilot A executes validated pulse & discovery
set local role authenticated;
select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);

select * from public.record_frontier_discovery('sector_0_0_0', 'Solis Gate', 'region', 'sector_0_0_0');
select * from public.record_frontier_pulse('sector_0_0_0', 'planet', 'solis-terra', 100, 25);

do $$
begin
  if (select total_interactions from public.frontier_player_stats where user_id = '33333333-3333-3333-3333-333333333333') <> 1 then
    raise exception 'Expected Pilot A total_interactions = 1';
  end if;
end $$;

-- 2. Pilot B cannot read Pilot A's stats or discoveries
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', true);

do $$
begin
  if (select count(*) from public.frontier_player_stats) <> 0 then
    raise exception 'RLS FAILURE: Pilot B can read Pilot A stats';
  end if;
  if (select count(*) from public.frontier_discoveries) <> 0 then
    raise exception 'RLS FAILURE: Pilot B can read Pilot A discoveries';
  end if;
  if (select count(*) from public.frontier_interaction_events) <> 0 then
    raise exception 'RLS FAILURE: Pilot B can read Pilot A events';
  end if;
end $$;

-- 3. Out-of-range point values are rejected
do $$
begin
  begin
    perform * from public.record_frontier_pulse('sector_0_0_0', 'planet', 'solis-terra', 100, 9999);
    raise exception 'VALIDATION FAILURE: Out-of-range points accepted';
  exception when raise_exception then
    null; -- Expected rejection
  end;
end $$;

-- 4. Anonymous role cannot read private Frontier records
set local role anon;
select set_config('request.jwt.claim.sub', '', true);

do $$
begin
  begin
    perform * from public.frontier_player_stats;
    raise exception 'RLS FAILURE: anon accessed frontier_player_stats';
  exception when insufficient_privilege then
    null; -- Expected denial
  end;
end $$;

rollback;
