-- Seed data for Event Registration with QR Check-in.
-- Run after the migration. Safe to run again: existing rows are skipped, not duplicated.
-- All times are Cebu time (Asia/Manila, UTC+8).

-- ---------------------------------------------------------------------------
-- Demo staff accounts (logins are in the README). Passwords are bcrypt hashes, cost 12.
-- ---------------------------------------------------------------------------
insert into public.staff_users (name, username, password_hash, role) values
  ('Demo Organizer', 'organizer',
   '$2b$12$ZXdBSZjyuYBof0hV.Elx8eBbWAFEf9c3yCV/pfFhmWgtY/FMuZ7ki', 'organizer'),
  ('Demo Door Staff', 'door',
   '$2b$12$cUjJYB7tX6X6SDVZppOYHuwV9hUXSj7VdEwrYF439m.DYeQvsJfC.', 'door_staff')
on conflict (username) do nothing;

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
insert into public.events (id, code_prefix, title, description, venue, starts_at, ends_at, capacity, status) values
  -- Required demo event
  ('a1000000-0000-4000-8000-000000000001', 'CDM', 'Cebu Dev Meetup 2026',
   'An afternoon of lightning talks and networking for Cebu developers. Bring your laptop and your questions.',
   'Ayala Center Cebu, Function Room 2',
   '2026-12-12 13:00:00+08', '2026-12-12 17:00:00+08', 30, 'published'),

  -- Second normal event
  ('a1000000-0000-4000-8000-000000000002', 'UXN', 'Cebu UX & Design Night',
   'Designers and developers share case studies on building usable apps for Filipino users.',
   'Cebu IT Park, The Walk, Event Hall',
   '2027-01-16 18:00:00+08', '2027-01-16 21:00:00+08', 50, 'published'),

  -- Small event that is already full, so testers can see "Full"
  ('a1000000-0000-4000-8000-000000000003', 'RSJ', 'React Study Jam (Small Group)',
   'A hands-on, small-group session building a React app from scratch. Limited to 5 seats.',
   'SM City Cebu, Cyberzone Training Room',
   '2026-12-19 09:00:00+08', '2026-12-19 12:00:00+08', 5, 'published'),

  -- Past event, to show "Ended"
  ('a1000000-0000-4000-8000-000000000004', 'PYC', 'Python Cebu Meetup',
   'Monthly meetup of the Python Cebu community.',
   'University of San Carlos, Talamban Campus, Room LB 485',
   '2026-11-08 14:00:00+08', '2026-11-08 17:00:00+08', 40, 'published')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Registrations
-- Inserted directly (not via register_attendee) so the ticket codes are fixed and
-- easy to use in testing. Codes use the same 31-character alphabet as real ones.
-- ---------------------------------------------------------------------------
insert into public.registrations (event_id, full_name, email, mobile, ticket_code, status, registered_at, checked_in_at) values
  -- React Study Jam: 5 of 5 taken -> Full
  ('a1000000-0000-4000-8000-000000000003', 'Maria Santos',     'maria.santos@example.com',  '09171234501', 'RSJ-4H7KQ2', 'confirmed', '2026-11-20 10:12:00+08', null),
  ('a1000000-0000-4000-8000-000000000003', 'Juan Dela Cruz',   'juan.delacruz@example.com', '09171234502', 'RSJ-9MPX3T', 'confirmed', '2026-11-20 11:40:00+08', null),
  ('a1000000-0000-4000-8000-000000000003', 'Angela Reyes',     'angela.reyes@example.com',  '09181234503', 'RSJ-W6ZB8N', 'confirmed', '2026-11-21 08:05:00+08', null),
  ('a1000000-0000-4000-8000-000000000003', 'Paolo Villanueva', 'paolo.v@example.com',       '09191234504', 'RSJ-K2RD7F', 'confirmed', '2026-11-22 15:30:00+08', null),
  ('a1000000-0000-4000-8000-000000000003', 'Kristine Lim',     'kristine.lim@example.com',  '09201234505', 'RSJ-T5GH9C', 'confirmed', '2026-11-23 19:45:00+08', null),
  -- ...and two people waiting in line (#1 and #2)
  ('a1000000-0000-4000-8000-000000000003', 'Nico Fernandez',   'nico.fernandez@example.com', '09271234506', 'RSJ-6QJM4P', 'waitlisted', '2026-11-24 08:30:00+08', null),
  ('a1000000-0000-4000-8000-000000000003', 'Lea Ramos',        'lea.ramos@example.com',      '09281234507', 'RSJ-B3XV8K', 'waitlisted', '2026-11-24 12:10:00+08', null),

  -- Cebu Dev Meetup: a few registrations so the attendee list isn't empty
  ('a1000000-0000-4000-8000-000000000001', 'Carlo Mendoza',    'carlo.mendoza@example.com', '09171112233', 'CDM-7K3P9Q', 'confirmed', '2026-11-25 09:00:00+08', null),
  ('a1000000-0000-4000-8000-000000000001', 'Bea Navarro',      'bea.navarro@example.com',   '09223334455', 'CDM-X8N4WE', 'confirmed', '2026-11-26 13:20:00+08', null),

  -- Python Cebu Meetup (past): one attended, one no-show
  ('a1000000-0000-4000-8000-000000000004', 'Miguel Garcia',    'miguel.garcia@example.com', '09175556677', 'PYC-3VJ6MA', 'checked_in', '2026-11-01 10:00:00+08', '2026-11-08 13:52:00+08'),
  ('a1000000-0000-4000-8000-000000000004', 'Rica Bautista',    'rica.bautista@example.com', '09176667788', 'PYC-H9TQ2Z', 'confirmed',  '2026-11-02 17:15:00+08', null)
on conflict (ticket_code) do nothing;

-- The past event's check-in was done by the demo organizer.
update public.registrations r
set checked_in_by = s.id
from public.staff_users s
where s.username = 'organizer'
  and r.status = 'checked_in'
  and r.checked_in_by is null;
