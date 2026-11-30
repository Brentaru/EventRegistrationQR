-- Level 2 · Slice 10: staff dashboard.
--
-- The dashboard shows every count per event. event_summaries already has taken, checked_in and
-- waitlisted; this adds cancelled (at the end, so existing columns keep their places). No-shows
-- are not stored: they are taken - checked_in, shown only once the event has started.

create or replace view public.event_summaries with (security_invoker = true) as
select
  e.*,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status in ('confirmed', 'checked_in'))::int as taken,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status = 'checked_in')::int               as checked_in,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status = 'waitlisted')::int               as waitlisted,
  (select count(*) from public.registrations r
    where r.event_id = e.id and r.status = 'cancelled')::int                as cancelled
from public.events e;
