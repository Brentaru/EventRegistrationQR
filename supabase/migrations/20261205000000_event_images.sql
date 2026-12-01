-- Extra (beyond the brief): an optional cover image per event.
--
-- The image file lives in Supabase Storage, in the public "event-images" bucket. The events row
-- only keeps its path inside the bucket, like "<event id>/<random id>.webp". No path means no
-- image, and the screens fall back to the date tile.

alter table public.events
  add column image_path text
  check (image_path is null or image_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$');

-- event_summaries is "e.* plus counts", and e.* gained a column in the middle, so the view is
-- rebuilt rather than replaced (create or replace can only add columns at the end).
drop view public.event_summaries;

create view public.event_summaries with (security_invoker = true) as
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

revoke all on public.event_summaries from anon, authenticated;
grant select on public.event_summaries to service_role;

-- The bucket. Public = anyone can view a file by its URL (event covers are public anyway).
-- No storage policies are added, so only the server (service_role) can upload or delete.
-- Size and type limits are enforced by Storage too, on top of the checks in the server action.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-images', 'event-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
