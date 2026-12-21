-- Harshi's ATAR coach: accounts, families and progress tables.
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run again: it only creates what is missing and refreshes the rules.
-- It does not touch the older save_progress/get_progress functions, so the old dashboard link keeps working.

-- ============ families and people ============
create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our family' check (char_length(name) <= 60),
  invite_code text unique not null default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  created_by uuid not null default auth.uid(),
  legacy_retired boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key,
  role text not null check (role in ('parent', 'student')),
  display_name text not null default '' check (char_length(display_name) <= 40),
  family_id uuid references public.families(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists profiles_family_idx on public.profiles (family_id);

-- ============ helper checks (run with owner rights so policies don't loop) ============
create or replace function public.my_family() returns uuid
language sql stable security definer set search_path = public as $$
  select family_id from public.profiles where id = auth.uid()
$$;

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

-- True for the student herself, or a parent in the same family.
create or replace function public.can_read_student(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    sid = auth.uid() or exists (
      select 1 from public.profiles s join public.profiles p on p.family_id = s.family_id
      where s.id = sid and s.role = 'student' and s.family_id is not null
        and p.id = auth.uid() and p.role = 'parent'))
$$;

-- ============ actions (the only way to create families and profiles) ============
-- Parent: create the family and become its parent. Returns the family row (with the invite code).
create or replace function public.create_family(p_name text, p_display text) returns public.families
language plpgsql security definer set search_path = public as $$
declare f public.families; r text;
begin
  if auth.uid() is null then raise exception 'Not logged in'; end if;
  select role into r from public.profiles where id = auth.uid();
  if r = 'student' then raise exception 'A student account cannot create a family'; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and family_id is not null) then
    select * into f from public.families where id = public.my_family(); return f;
  end if;
  insert into public.families (name, created_by) values (coalesce(nullif(trim(p_name), ''), 'Our family'), auth.uid()) returning * into f;
  insert into public.profiles (id, role, display_name, family_id) values (auth.uid(), 'parent', left(coalesce(p_display, ''), 40), f.id)
    on conflict (id) do update set family_id = f.id, role = 'parent', display_name = left(coalesce(p_display, ''), 40);
  return f;
end $$;

-- Student (or a second parent): join a family with its invite code.
create or replace function public.join_family(p_code text, p_display text, p_role text default 'student') returns uuid
language plpgsql security definer set search_path = public as $$
declare fid uuid; cur public.profiles;
begin
  if auth.uid() is null then raise exception 'Not logged in'; end if;
  if p_role not in ('student', 'parent') then raise exception 'Unknown role'; end if;
  select id into fid from public.families where invite_code = upper(trim(p_code));
  if fid is null then raise exception 'That family code is not right'; end if;
  select * into cur from public.profiles where id = auth.uid();
  if cur.id is not null and cur.family_id is not null and cur.family_id <> fid then raise exception 'This account already belongs to another family'; end if;
  if cur.id is not null and cur.role <> p_role then raise exception 'This account is already set up as a %', cur.role; end if;
  insert into public.profiles (id, role, display_name, family_id) values (auth.uid(), p_role, left(coalesce(p_display, ''), 40), fid)
    on conflict (id) do update set family_id = fid, display_name = left(coalesce(p_display, ''), 40);
  return fid;
end $$;

create or replace function public.set_display_name(p_display text) returns void
language sql security definer set search_path = public as $$
  update public.profiles set display_name = left(coalesce(p_display, ''), 40) where id = auth.uid()
$$;

-- Parent: make a fresh invite code (the old one stops working).
create or replace function public.new_invite_code() returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if public.my_role() <> 'parent' then raise exception 'Only a parent can do this'; end if;
  c := upper(substr(md5(gen_random_uuid()::text), 1, 8));
  update public.families set invite_code = c where id = public.my_family();
  return c;
end $$;

-- Parent: switch the old family-code dashboard link off (or back on).
create or replace function public.retire_legacy(p_off boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() <> 'parent' then raise exception 'Only a parent can do this'; end if;
  update public.families set legacy_retired = p_off where id = public.my_family();
end $$;

-- ============ the student's data ============
create table if not exists public.student_state (
  student_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  state jsonb not null check (octet_length(state::text) < 3000000),
  app_version int not null default 2,
  updated_at timestamptz not null default now()
);

create table if not exists public.progress_events (
  id uuid primary key,
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  session_id uuid,
  kind text not null check (char_length(kind) <= 30),
  course text check (char_length(course) <= 30),
  skill text check (char_length(skill) <= 40),
  correct boolean,
  level smallint,
  ms int check (ms >= 0 and ms < 86400000),
  tags text[] not null default '{}',
  detail jsonb not null default '{}' check (octet_length(detail::text) < 8000),
  at timestamptz not null default now()
);
create index if not exists progress_events_student_at_idx on public.progress_events (student_id, at desc);

create table if not exists public.skill_mastery (
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  skill text not null check (char_length(skill) <= 40),
  course text,
  mastery smallint not null default 0 check (mastery between 0 and 4),
  level smallint not null default 1,
  correct int not null default 0,
  total int not null default 0,
  last_practised date,
  updated_at timestamptz not null default now(),
  primary key (student_id, skill)
);

create table if not exists public.course_progress (
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  course text not null check (char_length(course) <= 30),
  pct smallint not null default 0 check (pct between 0 and 100),
  lessons_done int not null default 0,
  lessons_total int not null default 0,
  certified_on date,
  updated_at timestamptz not null default now(),
  primary key (student_id, course)
);

create table if not exists public.game_scores (
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  game text not null check (char_length(game) <= 30),
  best numeric not null default 0,
  level smallint not null default 1,
  plays int not null default 0,
  last_played date,
  updated_at timestamptz not null default now(),
  primary key (student_id, game)
);

create table if not exists public.coach_messages (
  id uuid primary key,
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 20000),
  at timestamptz not null default now()
);
create index if not exists coach_messages_student_at_idx on public.coach_messages (student_id, at desc);

create table if not exists public.milestones (
  student_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  milestone text not null check (char_length(milestone) <= 20),
  title text not null default '' check (char_length(title) <= 120),
  status text not null default 'open' check (status in ('open', 'ok', 'off')),
  due date,
  updated_at timestamptz not null default now(),
  primary key (student_id, milestone)
);

-- ============ row-level security ============
alter table public.families enable row level security;
alter table public.profiles enable row level security;
alter table public.student_state enable row level security;
alter table public.progress_events enable row level security;
alter table public.skill_mastery enable row level security;
alter table public.course_progress enable row level security;
alter table public.game_scores enable row level security;
alter table public.coach_messages enable row level security;
alter table public.milestones enable row level security;

drop policy if exists fam_read on public.families;
create policy fam_read on public.families for select to authenticated using (id = public.my_family());

drop policy if exists prof_read on public.profiles;
create policy prof_read on public.profiles for select to authenticated
  using (id = auth.uid() or (family_id is not null and family_id = public.my_family()));

-- Same four rules on every student table: the student writes her own rows; she and her parents can read them.
do $$
declare t text;
begin
  foreach t in array array['student_state', 'progress_events', 'skill_mastery', 'course_progress', 'game_scores', 'coach_messages', 'milestones'] loop
    execute format('drop policy if exists s_read on public.%I', t);
    execute format('drop policy if exists s_insert on public.%I', t);
    execute format('drop policy if exists s_update on public.%I', t);
    execute format('drop policy if exists s_delete on public.%I', t);
    execute format('create policy s_read on public.%I for select to authenticated using (public.can_read_student(student_id))', t);
    execute format($p$create policy s_insert on public.%I for insert to authenticated with check (student_id = auth.uid() and public.my_role() = 'student')$p$, t);
    execute format('create policy s_update on public.%I for update to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid())', t);
    execute format('create policy s_delete on public.%I for delete to authenticated using (student_id = auth.uid())', t);
  end loop;
end $$;

-- Logged-out visitors get nothing at all.
revoke all on public.families, public.profiles, public.student_state, public.progress_events, public.skill_mastery,
  public.course_progress, public.game_scores, public.coach_messages, public.milestones from anon;
grant select on public.families, public.profiles to authenticated;
grant select, insert, update, delete on public.student_state, public.progress_events, public.skill_mastery,
  public.course_progress, public.game_scores, public.coach_messages, public.milestones to authenticated;
revoke execute on function public.create_family(text, text), public.join_family(text, text, text), public.set_display_name(text),
  public.new_invite_code(), public.retire_legacy(boolean) from anon, public;
grant execute on function public.create_family(text, text), public.join_family(text, text, text), public.set_display_name(text),
  public.new_invite_code(), public.retire_legacy(boolean), public.my_family(), public.my_role(), public.can_read_student(uuid) to authenticated;

-- ============ live updates for the parent dashboard ============
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.progress_events; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.student_state; exception when duplicate_object then null; end;
  end if;
end $$;
