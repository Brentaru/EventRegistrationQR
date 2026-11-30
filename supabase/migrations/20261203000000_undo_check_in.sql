-- Level 2 · Slice 11: undo a check-in, and record who did it.
--
-- Undo puts a checked-in registration back to Confirmed, so the ticket can be checked in again.
-- The registration row only keeps the current check-in, so every undo is written to audit_logs
-- with the check-in it removed: the record survives even after the ticket is checked in again.

create table public.audit_logs (
  id              bigint generated always as identity primary key,
  action          text not null check (action in ('undo_check_in')),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  staff_id        uuid not null references public.staff_users(id),
  details         jsonb not null default '{}'::jsonb,  -- e.g. the check-in time that was undone
  created_at      timestamptz not null default now()
);

create index audit_logs_registration_idx on public.audit_logs (registration_id, created_at);
create index audit_logs_staff_idx on public.audit_logs (staff_id);

-- Same lockdown as the other tables: only the server (service_role) can read or write.
alter table public.audit_logs enable row level security;
revoke all on public.audit_logs from anon, authenticated;
grant  all on public.audit_logs to service_role;

-- ---------------------------------------------------------------------------
-- undo_check_in: staff (p_staff_id) undo a check-in for a ticket of the event they are on.
-- Locks the registration row (like check_in_ticket), so an undo and a scan of the same ticket
-- can't overlap. The status change and the audit entry happen in one transaction.
-- Returns jsonb: { result: undone | not_found | not_checked_in, status?, full_name?, ticket_code? }
-- ---------------------------------------------------------------------------

create or replace function public.undo_check_in(
  p_ticket_code text,
  p_event_id    uuid,
  p_staff_id    uuid
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_reg public.registrations%rowtype;
begin
  select * into v_reg
  from public.registrations
  where ticket_code = upper(trim(p_ticket_code))
  for update;

  if not found or v_reg.event_id <> p_event_id then
    return jsonb_build_object('result', 'not_found');
  end if;

  if v_reg.status <> 'checked_in' then
    return jsonb_build_object('result', 'not_checked_in', 'status', v_reg.status, 'ticket_code', v_reg.ticket_code);
  end if;

  update public.registrations
  set status = 'confirmed', checked_in_at = null, checked_in_by = null
  where id = v_reg.id;

  insert into public.audit_logs (action, registration_id, staff_id, details)
  values ('undo_check_in', v_reg.id, p_staff_id, jsonb_build_object(
    'checked_in_at', v_reg.checked_in_at,
    'checked_in_by', v_reg.checked_in_by));

  return jsonb_build_object('result', 'undone', 'full_name', v_reg.full_name, 'ticket_code', v_reg.ticket_code);
end;
$$;

revoke execute on function public.undo_check_in(text, uuid, uuid) from public, anon, authenticated;
grant  execute on function public.undo_check_in(text, uuid, uuid) to service_role;
