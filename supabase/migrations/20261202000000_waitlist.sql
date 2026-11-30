-- Level 2 · Slice 08: waitlist and promotion.
--
-- When an event is full, people can choose to join the waitlist. They get a ticket code but no
-- QR code, and their status is 'waitlisted'. Their place in line is their registration order.
-- When a spot frees up (a cancel or a higher capacity), staff promote the first person in line,
-- who becomes 'confirmed' and can check in like anyone else.

alter table public.registrations
  add column promoted_at timestamptz,
  add column promoted_by uuid references public.staff_users(id);

create index registrations_promoted_by_idx on public.registrations (promoted_by);

-- The waitlist in line order, per event.
create index registrations_waitlist_idx
  on public.registrations (event_id, registered_at, id)
  where status = 'waitlisted';

-- ---------------------------------------------------------------------------
-- event_summaries: add the waitlist count (new column goes last, as create or replace needs).
-- ---------------------------------------------------------------------------

create or replace view public.event_summaries with (security_invoker = true) as
select
  e.*,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status in ('confirmed', 'checked_in'))::int as taken,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status = 'checked_in')::int               as checked_in,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status = 'waitlisted')::int               as waitlisted
from public.events e;

-- ---------------------------------------------------------------------------
-- register_attendee: same rules as before, plus p_join_waitlist.
-- When the event is full: without p_join_waitlist the result is 'full' (nothing saved), so the
-- person is asked first; with it, they are saved as 'waitlisted'.
-- Returns jsonb: { result: ok|waitlisted|event_not_found|not_open|ended|duplicate|full, ticket_code? }
-- ---------------------------------------------------------------------------

drop function public.register_attendee(uuid, text, text, text);

create or replace function public.register_attendee(
  p_event_id       uuid,
  p_full_name      text,
  p_email          text,
  p_mobile         text,
  p_join_waitlist  boolean default false
) returns jsonb
language plpgsql
set search_path = public, extensions
as $$
declare
  v_event    public.events%rowtype;
  v_email    text := lower(trim(p_email));
  v_taken    integer;
  v_status   text := 'confirmed';
  v_code     text;
  -- 31 characters: no 0/O/1/I/L so codes are easy to read aloud and type
  v_alphabet text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_byte     integer;
  i          integer;
begin
  -- Same lock as promote_next, so a new registration and a promotion can't both take one free spot.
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
    if not p_join_waitlist then
      return jsonb_build_object('result', 'full');
    end if;
    v_status := 'waitlisted';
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
      insert into public.registrations (event_id, full_name, email, mobile, ticket_code, status)
      values (p_event_id, trim(p_full_name), v_email, p_mobile, v_code, v_status);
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

  return jsonb_build_object(
    'result', case when v_status = 'waitlisted' then 'waitlisted' else 'ok' end,
    'ticket_code', v_code);
end;
$$;

-- ---------------------------------------------------------------------------
-- promote_next: staff move the first person in line (oldest registration) to Confirmed.
-- Locks the event row (like register_attendee) and re-counts, so it only promotes when a spot
-- is really free, and two staff pressing Promote at once can't both fill the same spot.
-- Returns jsonb: { result: promoted|no_spot|empty|ended|event_not_found, ticket_code?, full_name? }
-- ---------------------------------------------------------------------------

create or replace function public.promote_next(
  p_event_id uuid,
  p_staff_id uuid
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_event public.events%rowtype;
  v_taken integer;
  v_reg   public.registrations%rowtype;
begin
  select * into v_event from public.events where id = p_event_id for update;
  if not found then
    return jsonb_build_object('result', 'event_not_found');
  end if;
  if v_event.ends_at <= now() then
    return jsonb_build_object('result', 'ended');
  end if;

  select count(*) into v_taken
  from public.registrations r
  where r.event_id = p_event_id and r.status in ('confirmed', 'checked_in');

  if v_taken >= v_event.capacity then
    return jsonb_build_object('result', 'no_spot');
  end if;

  select * into v_reg
  from public.registrations r
  where r.event_id = p_event_id and r.status = 'waitlisted'
  order by r.registered_at, r.id
  limit 1
  for update;

  if not found then
    return jsonb_build_object('result', 'empty');
  end if;

  update public.registrations
  set status = 'confirmed', promoted_at = now(), promoted_by = p_staff_id
  where id = v_reg.id;

  return jsonb_build_object('result', 'promoted', 'ticket_code', v_reg.ticket_code, 'full_name', v_reg.full_name);
end;
$$;

revoke execute on function public.register_attendee(uuid, text, text, text, boolean) from public, anon, authenticated;
revoke execute on function public.promote_next(uuid, uuid) from public, anon, authenticated;
grant  execute on function public.register_attendee(uuid, text, text, text, boolean) to service_role;
grant  execute on function public.promote_next(uuid, uuid) to service_role;

-- ---------------------------------------------------------------------------
-- waitlist_position: 1 = next in line. Same order as promote_next (registered_at, then id).
-- Null when the ticket isn't waitlisted.
-- ---------------------------------------------------------------------------

create or replace function public.waitlist_position(p_ticket_code text)
returns integer
language sql
stable
set search_path = public
as $$
  select (
    select count(*)::int + 1
    from public.registrations w
    where w.event_id = me.event_id
      and w.status = 'waitlisted'
      and (w.registered_at, w.id) < (me.registered_at, me.id)
  )
  from public.registrations me
  where me.ticket_code = p_ticket_code and me.status = 'waitlisted';
$$;

revoke execute on function public.waitlist_position(text) from public, anon, authenticated;
grant  execute on function public.waitlist_position(text) to service_role;
