-- Level 2 · Slice 07: event management (create, edit, close).
--
-- The rules that depend on other rows are checked inside save_event, with the event row
-- locked. register_attendee locks the same row, so a capacity change and a registration can
-- never interleave. For example, capacity can't drop to 5 while a 6th person is being saved.

-- Ticket prefixes identify the event at the door, so two events can't share one.
alter table public.events add constraint events_code_prefix_unique unique (code_prefix);

-- ---------------------------------------------------------------------------
-- save_event: creates (p_id null) or updates an event.
-- Returns jsonb: { result: ok, id }
--              | { result: not_found }
--              | { result: prefix_taken }     another event already uses that prefix
--              | { result: prefix_locked }    tickets already carry the old prefix
--              | { result: draft_locked }     people hold tickets, so it can't go back to Draft
--              | { result: below_taken, taken } capacity lower than Confirmed + Checked in
-- Field checks (lengths, end after start, capacity >= 1) happen in the app first and are
-- backed up by the table's own check constraints.
-- ---------------------------------------------------------------------------

create or replace function public.save_event(
  p_id          uuid,
  p_code_prefix text,
  p_title       text,
  p_description text,
  p_venue       text,
  p_starts_at   timestamptz,
  p_ends_at     timestamptz,
  p_capacity    integer,
  p_status      text
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_event  public.events%rowtype;
  v_prefix text := upper(trim(p_code_prefix));
  v_any    integer;
  v_active integer;
  v_taken  integer;
  v_id     uuid;
begin
  if p_id is null then
    begin
      insert into public.events
        (code_prefix, title, description, venue, starts_at, ends_at, capacity, status)
      values
        (v_prefix, trim(p_title), trim(p_description), trim(p_venue),
         p_starts_at, p_ends_at, p_capacity, p_status)
      returning id into v_id;
    exception when unique_violation then
      return jsonb_build_object('result', 'prefix_taken');
    end;
    return jsonb_build_object('result', 'ok', 'id', v_id);
  end if;

  select * into v_event from public.events where id = p_id for update;
  if not found then
    return jsonb_build_object('result', 'not_found');
  end if;

  select
    count(*),
    count(*) filter (where status <> 'cancelled'),
    count(*) filter (where status in ('confirmed', 'checked_in'))
  into v_any, v_active, v_taken
  from public.registrations
  where event_id = p_id;

  if v_prefix <> v_event.code_prefix and v_any > 0 then
    return jsonb_build_object('result', 'prefix_locked');
  end if;
  if p_status = 'draft' and v_event.status <> 'draft' and v_active > 0 then
    return jsonb_build_object('result', 'draft_locked');
  end if;
  if p_capacity < v_taken then
    return jsonb_build_object('result', 'below_taken', 'taken', v_taken);
  end if;

  begin
    update public.events
    set code_prefix = v_prefix,
        title       = trim(p_title),
        description = trim(p_description),
        venue       = trim(p_venue),
        starts_at   = p_starts_at,
        ends_at     = p_ends_at,
        capacity    = p_capacity,
        status      = p_status
    where id = p_id;
  exception when unique_violation then
    return jsonb_build_object('result', 'prefix_taken');
  end;

  return jsonb_build_object('result', 'ok', 'id', p_id);
end;
$$;

revoke execute on function public.save_event(uuid, text, text, text, text, timestamptz, timestamptz, integer, text)
  from public, anon, authenticated;
grant  execute on function public.save_event(uuid, text, text, text, text, timestamptz, timestamptz, integer, text)
  to service_role;
