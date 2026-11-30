-- Level 2 · Slice 09: cancel a registration.
--
-- Cancelling only changes the status, so the row (and its ticket code) is kept for the record.
-- Capacity counts Confirmed + Checked in only, so a cancelled row frees its spot automatically.
-- The partial unique index on (event_id, email) ignores cancelled rows, so the same person
-- can register again later.

alter table public.registrations
  add column cancelled_at timestamptz,
  add column cancelled_by uuid references public.staff_users(id);  -- null = the attendee cancelled

create index registrations_cancelled_by_idx on public.registrations (cancelled_by);

-- ---------------------------------------------------------------------------
-- cancel_registration: used by attendees (p_email set, p_staff_id null) and by staff
-- (p_staff_id set, p_event_id = the event whose list they are on).
-- Locks the registration row, so a cancel and a check-in on the same ticket can't overlap:
-- whichever runs second sees the other's result.
-- Returns jsonb: { result: cancelled | not_found | already_cancelled | checked_in, ticket_code? }
-- ---------------------------------------------------------------------------

create or replace function public.cancel_registration(
  p_ticket_code text,
  p_email       text default null,
  p_staff_id    uuid default null,
  p_event_id    uuid default null
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_reg public.registrations%rowtype;
begin
  if p_staff_id is null and p_email is null then
    return jsonb_build_object('result', 'not_found');
  end if;

  select * into v_reg
  from public.registrations
  where ticket_code = upper(trim(p_ticket_code))
  for update;

  if not found
     or (p_staff_id is null and v_reg.email <> lower(trim(p_email)))
     or (p_event_id is not null and v_reg.event_id <> p_event_id) then
    return jsonb_build_object('result', 'not_found');
  end if;

  if v_reg.status = 'cancelled' then
    return jsonb_build_object('result', 'already_cancelled', 'ticket_code', v_reg.ticket_code);
  end if;
  if v_reg.status = 'checked_in' then
    return jsonb_build_object('result', 'checked_in', 'ticket_code', v_reg.ticket_code);
  end if;

  update public.registrations
  set status = 'cancelled', cancelled_at = now(), cancelled_by = p_staff_id
  where id = v_reg.id;

  return jsonb_build_object('result', 'cancelled', 'ticket_code', v_reg.ticket_code);
end;
$$;

revoke execute on function public.cancel_registration(text, text, uuid, uuid) from public, anon, authenticated;
grant  execute on function public.cancel_registration(text, text, uuid, uuid) to service_role;
