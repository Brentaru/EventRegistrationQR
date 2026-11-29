-- Event Registration with QR Check-in — Level 1 schema
-- Run this in the Supabase SQL Editor (or `supabase db push`), then run supabase/seed.sql.
--
-- Security model: the browser never talks to Supabase directly. All reads/writes go through
-- the Next.js server using the secret (service_role) key. RLS is enabled with NO policies,
-- so the public anon/publishable key cannot read or write anything.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.staff_users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  username      text not null unique,
  password_hash text not null,                       -- bcrypt hash, never plain text
  role          text not null default 'organizer'
                check (role in ('organizer', 'door_staff')),
  created_at    timestamptz not null default now()
);

create table public.events (
  id          uuid primary key default gen_random_uuid(),
  code_prefix text not null check (code_prefix ~ '^[A-Z]{2,5}$'),  -- e.g. CDM -> CDM-7K3P9Q
  title       text not null,
  description text not null default '',
  venue       text not null,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  capacity    integer not null check (capacity >= 1),
  status      text not null default 'published'
              check (status in ('draft', 'published', 'closed')),
  created_at  timestamptz not null default now(),
  constraint events_end_after_start check (ends_at > starts_at)
);

create table public.registrations (
  id             uuid primary key default gen_random_uuid(),
  event_id       uuid not null references public.events(id) on delete cascade,
  full_name      text not null,
  email          text not null check (email = lower(email)),   -- stored lower-case
  mobile         text not null check (mobile ~ '^09[0-9]{9}$'),
  ticket_code    text not null unique,
  status         text not null default 'confirmed'
                 check (status in ('confirmed', 'checked_in', 'waitlisted', 'cancelled')),
  registered_at  timestamptz not null default now(),
  checked_in_at  timestamptz,
  checked_in_by  uuid references public.staff_users(id)
);

create index registrations_event_idx on public.registrations (event_id);

-- One active registration per email per event (cancelled ones don't block re-registering).
create unique index registrations_one_active_email_per_event
  on public.registrations (event_id, email)
  where status <> 'cancelled';

-- ---------------------------------------------------------------------------
-- Lock everything down: only the server (service_role) can touch data.
-- ---------------------------------------------------------------------------

alter table public.staff_users   enable row level security;
alter table public.events        enable row level security;
alter table public.registrations enable row level security;

revoke all on public.staff_users, public.events, public.registrations from anon, authenticated;
grant  all on public.staff_users, public.events, public.registrations to service_role;

-- Events + live counts. security_invoker makes the view respect the RLS above.
create view public.event_summaries with (security_invoker = true) as
select
  e.*,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status in ('confirmed', 'checked_in'))::int as taken,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status = 'checked_in')::int               as checked_in
from public.events e;

revoke all on public.event_summaries from anon, authenticated;
grant select on public.event_summaries to service_role;

-- ---------------------------------------------------------------------------
-- register_attendee: the ONLY way registrations are created.
-- Locks the event row so two people can't grab the last spot at the same time,
-- re-checks capacity on the server, blocks duplicate emails, and generates the ticket code.
-- Returns jsonb: { result: ok|event_not_found|not_open|ended|duplicate|full, ticket_code? }
-- ---------------------------------------------------------------------------

create or replace function public.register_attendee(
  p_event_id  uuid,
  p_full_name text,
  p_email     text,
  p_mobile    text
) returns jsonb
language plpgsql
set search_path = public, extensions
as $$
declare
  v_event    public.events%rowtype;
  v_email    text := lower(trim(p_email));
  v_taken    integer;
  v_code     text;
  -- 31 characters: no 0/O/1/I/L so codes are easy to read aloud and type
  v_alphabet text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_byte     integer;
  i          integer;
begin
  select * into v_event from public.events where id = p_event_id for update;

  if not found then
    return jsonb_build_object('result', 'event_not_found');
  end if;
  if v_event.status <> 'published' then
    return jsonb_build_object('result', 'not_open');
  end if;
  if v_event.ends_at <= now() then
    return jsonb_build_object('result', 'ended');
  end if;

  if exists (
    select 1 from public.registrations r
    where r.event_id = p_event_id and r.email = v_email and r.status <> 'cancelled'
  ) then
    return jsonb_build_object('result', 'duplicate');
  end if;

  select count(*) into v_taken
  from public.registrations r
  where r.event_id = p_event_id and r.status in ('confirmed', 'checked_in');

  if v_taken >= v_event.capacity then
    return jsonb_build_object('result', 'full');
  end if;

  loop
    v_code := v_event.code_prefix || '-';
    for i in 1..6 loop
      -- Rejection sampling: only bytes 0..247 (= 31 * 8) are used, so every
      -- character is equally likely. Plain "byte % 31" would favour the first few.
      loop
        v_byte := get_byte(gen_random_bytes(1), 0);
        exit when v_byte < 248;
      end loop;
      v_code := v_code || substr(v_alphabet, 1 + (v_byte % 31), 1);
    end loop;

    begin
      insert into public.registrations (event_id, full_name, email, mobile, ticket_code)
      values (p_event_id, trim(p_full_name), v_email, p_mobile, v_code);
      exit;  -- success
    exception when unique_violation then
      -- Either the duplicate-email index fired (race) or the ticket code collided (retry).
      if exists (
        select 1 from public.registrations r
        where r.event_id = p_event_id and r.email = v_email and r.status <> 'cancelled'
      ) then
        return jsonb_build_object('result', 'duplicate');
      end if;
    end;
  end loop;

  return jsonb_build_object('result', 'ok', 'ticket_code', v_code);
end;
$$;

-- ---------------------------------------------------------------------------
-- check_in_ticket: check 1 = does the code belong to this event? check 2 = status.
-- Locks the registration row so two scanners can't both get "Checked in".
-- Returns jsonb: { result: checked_in|already_checked_in|invalid|waitlisted|cancelled|not_event_day,
--                  full_name?, ticket_code?, checked_in_at? }
-- ---------------------------------------------------------------------------

create or replace function public.check_in_ticket(
  p_event_id       uuid,
  p_ticket_code    text,
  p_staff_id       uuid,
  p_event_day_only boolean default false
) returns jsonb
language plpgsql
set search_path = public, extensions
as $$
declare
  v_reg   public.registrations%rowtype;
  v_event public.events%rowtype;
  v_now   timestamptz := now();
begin
  select * into v_reg
  from public.registrations
  where ticket_code = upper(trim(p_ticket_code))
  for update;

  -- Check 1: code exists AND belongs to the selected event.
  if not found or v_reg.event_id <> p_event_id then
    return jsonb_build_object('result', 'invalid');
  end if;

  -- Check 2: status.
  if v_reg.status = 'checked_in' then
    return jsonb_build_object(
      'result', 'already_checked_in',
      'full_name', v_reg.full_name,
      'ticket_code', v_reg.ticket_code,
      'checked_in_at', v_reg.checked_in_at);
  end if;

  if v_reg.status <> 'confirmed' then
    return jsonb_build_object('result', v_reg.status, 'ticket_code', v_reg.ticket_code);
  end if;

  if p_event_day_only then
    select * into v_event from public.events where id = p_event_id;
    if (v_now at time zone 'Asia/Manila')::date
       <> (v_event.starts_at at time zone 'Asia/Manila')::date then
      return jsonb_build_object('result', 'not_event_day', 'ticket_code', v_reg.ticket_code);
    end if;
  end if;

  update public.registrations
  set status = 'checked_in', checked_in_at = v_now, checked_in_by = p_staff_id
  where id = v_reg.id;

  return jsonb_build_object(
    'result', 'checked_in',
    'full_name', v_reg.full_name,
    'ticket_code', v_reg.ticket_code,
    'checked_in_at', v_now);
end;
$$;

revoke execute on function public.register_attendee(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.check_in_ticket(uuid, text, uuid, boolean) from public, anon, authenticated;
grant  execute on function public.register_attendee(uuid, text, text, text) to service_role;
grant  execute on function public.check_in_ticket(uuid, text, uuid, boolean) to service_role;
