-- COSMORA RLS Isolation & Security Verification Script
-- Run inside a rolled-back transaction in Supabase SQL Editor or psql against a test database.

begin;

-- Create two isolated test users in auth.users
insert into auth.users (id, email)
values
  ('11111111-1111-1111-1111-111111111111', 'observer_a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'observer_b@example.com')
on conflict (id) do nothing;

-- 1. Test User A can insert and read User A's own data
set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);

insert into public.saved_objects (user_id, object_type, object_slug)
values ('11111111-1111-1111-1111-111111111111', 'planet', 'mars');

insert into public.observation_notes (user_id, object_type, object_slug, title, body)
values ('11111111-1111-1111-1111-111111111111', 'planet', 'mars', 'Olympus Mons', 'Observed shield volcano relief.');

do $$
begin
  if (select count(*) from public.saved_objects) <> 1 then
    raise exception 'Expected User A to see 1 saved_object';
  end if;
  if (select count(*) from public.observation_notes) <> 1 then
    raise exception 'Expected User A to see 1 observation_note';
  end if;
end $$;

-- 2. Test User B CANNOT read User A's data
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);

do $$
begin
  if (select count(*) from public.saved_objects) <> 0 then
    raise exception 'RLS FAILURE: User B can read User A saved_objects';
  end if;
  if (select count(*) from public.observation_notes) <> 0 then
    raise exception 'RLS FAILURE: User B can read User A observation_notes';
  end if;
end $$;

-- 3. Test User B CANNOT insert a row belonging to User A
do $$
begin
  begin
    insert into public.saved_objects (user_id, object_type, object_slug)
    values ('11111111-1111-1111-1111-111111111111', 'planet', 'earth');
    raise exception 'RLS FAILURE: User B inserted a row for User A';
  exception when insufficient_privilege or check_violation then
    null; -- Expected denial
  end;
end $$;

-- 4. Test Anonymous role CANNOT read private records
set local role anon;
select set_config('request.jwt.claim.sub', '', true);

do $$
begin
  begin
    perform * from public.saved_objects;
    raise exception 'RLS FAILURE: anon was able to query saved_objects';
  exception when insufficient_privilege then
    null; -- Expected denial via REVOKE
  end;
end $$;

rollback;
