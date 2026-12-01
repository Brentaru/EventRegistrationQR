# QuickCheck: Event Registration with QR Check-in

**QuickCheck** is a web app where an organizer's events have a set capacity, attendees register and get a QR code ticket, and door staff check people in by scanning or typing the ticket code.

| | |
|---|---|
| **Live demo** | **https://quick-check-alpha.vercel.app** (HTTPS, so the camera works on phones). Staff sign-in: see [Demo staff login](#demo-staff-login) |
| **Level reached** | **Level 3** (4 of the 6 items: 12 Camera QR scanning, 13 Last-spot race condition, 15 Email confirmation, 17 Deployment). Level 1: all 12 checks pass. Level 2: all 10 checks pass. Not built: 14 (rate limiting) and 16 (full audit log). |
| **Stack** | Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Supabase Postgres + Storage · Zod · bcrypt · jose · qrcode · @zxing/browser (camera scanning) · Nodemailer (SMTP) · hosted on Vercel |
| **Time zone** | Cebu time (Asia/Manila, UTC+8), 12-hour AM/PM on screen |

## Contents

- [Run it locally](#run-it-locally)
- [Deployment](#deployment)
- [Demo staff login](#demo-staff-login)
- [Features](#features)
- [Design](#design)
- [How the rules are enforced](#how-the-rules-are-enforced)
- [Data model](#data-model)
- [Project structure](#project-structure)
- [Known limitations](#known-limitations)
- [Acceptance checklist](#acceptance-checklist)

## Run it locally

**Needs:** Node.js 20 or newer, and a free [Supabase](https://supabase.com) project.

```bash
# 1. Install packages
npm install

# 2. Settings: copy the example file, then fill in the values (see below)
cp .env.example .env.local

# 3. Start the app
npm run dev
```

Open http://localhost:3000. To try it on a phone, open the **Network** address `npm run dev` prints (same Wi-Fi).

### Settings (`.env.local`)

| Name | Where to get it |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → Secret keys (`sb_secret_…`). Server-only. |
| `SESSION_SECRET` | Any random string of 32+ characters. Generate one: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
| `CHECKIN_EVENT_DAY_ONLY` | `false` while testing; `true` to allow check-in only on the event's own day |
| `APP_URL` | The app's public address, used for ticket links in emails. Defaults to `http://localhost:3000`; set it to the deployed HTTPS address in production |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Optional; leave `SMTP_HOST` empty and the app simply skips emails. For testing, use a **Mailtrap** sandbox so no real person gets an email: Mailtrap → Email Testing → Sandboxes → your inbox → Integration → SMTP (host `sandbox.smtp.mailtrap.io`, port `2525`) |
| `EMAIL_FROM` | Optional sender, defaults to `QuickCheck <tickets@quickcheck.test>` |

Never commit `.env.local`; it is ignored by git. `.env.example` holds fake values only.

### Load the database and seed data

In the Supabase dashboard, open **SQL Editor** and run these files in order:

1. `supabase/migrations/20261123000000_init.sql`: tables, constraints and the register/check-in functions
2. `supabase/migrations/20261129000000_index_checked_in_by.sql`: one extra index
3. `supabase/migrations/20261130000000_event_management.sql`: unique ticket prefixes and the `save_event` function
4. `supabase/migrations/20261201000000_cancel_registration.sql`: who cancelled and when, and the `cancel_registration` function
5. `supabase/migrations/20261202000000_waitlist.sql`: the waitlist option in `register_attendee`, plus `promote_next` and `waitlist_position`
6. `supabase/migrations/20261203000000_undo_check_in.sql`: the `audit_logs` table and the `undo_check_in` function
7. `supabase/migrations/20261204000000_dashboard_counts.sql`: a `cancelled` count on the `event_summaries` view, for the dashboard
8. `supabase/migrations/20261205000000_event_images.sql`: an optional cover image per event, and the public `event-images` Storage bucket
9. `supabase/seed.sql`: demo events, registrations and the staff accounts (safe to run again)
10. Demo cover photos: `node scripts/upload-seed-images.mjs` (uploads `supabase/seed-images/` to the bucket and links each photo to its event)

With the Supabase CLI instead: `supabase db push`, then run `seed.sql` and the photo script.

**Seed data**

| Event | Date (Cebu time) | Capacity | Seeded | Purpose |
|---|---|---|---|---|
| Cebu Dev Meetup 2026 | Sat, Dec 12, 2026 · 1:00–5:00 PM | 30 | 2 registered | Main demo event |
| React Study Jam (Small Group) | Sat, Dec 19, 2026 · 9:00 AM–12:00 PM | 5 | 5 registered + 2 waitlisted | Shows **Full** and the waitlist |
| Cebu UX & Design Night | Sat, Jan 16, 2027 · 6:00–9:00 PM | 50 | 0 | Second event |
| Python Cebu Meetup | Sun, Nov 8, 2026 · 2:00–5:00 PM | 40 | 2 (1 checked in) | Shows **Ended** |

Seeded ticket codes for testing check-in: `CDM-7K3P9Q`, `CDM-X8N4WE` (Cebu Dev Meetup), `RSJ-4H7KQ2` (React Study Jam, a different event). Waitlisted: `RSJ-6QJM4P` (Nico Fernandez, #1) and `RSJ-B3XV8K` (Lea Ramos, #2).

## Deployment

The live demo runs on **Vercel** (the Next.js app) with the same **Supabase** project for the database and image storage. Vercel serves it over HTTPS, which browsers require before they allow the camera.

1. Import the GitHub repository into Vercel (framework: Next.js; the default build command `npm run build` is used).
2. In **Settings → Environment Variables**, add every setting from the table above with the production values. Set `APP_URL` to the deployed address with `https://` and no trailing slash, for example `https://quick-check-alpha.vercel.app`, so email links point to the live site.
3. Deploy. Every push to `main` deploys again.

The settings are checked when the app starts: a missing or malformed value (for example `APP_URL` without `https://`) stops the build with a message naming the setting.

## Demo staff login

| Username | Password | Role |
|---|---|---|
| `organizer` | `CebuDev2026!` | Organizer |
| `door` | `DoorStaff2026!` | Door staff (check-in, attendee lists, cancel and promote; can't create or edit events) |

Sign in at `/staff/login` (also linked in the page footer). Passwords are stored only as bcrypt hashes (cost 12).

## Features

### Attendee
- **Event list** (`/`): upcoming events with date, Cebu time, venue and "12 of 30 spots left". Full events show **Full**; past events are listed under "Past events" and marked **Ended**.
- **Event cover images** (optional): on the event list the photo fills the right 30% of each card; on the event page it is a banner across the top. Events without one show the date tile only.
- **Event details** (`/events/[id]`): description and a **Register** button. On a full event the Register button is disabled (**Register · Full**), with **Join the waitlist** below it and how many people are waiting; an ended event has a disabled button with the reason.
- **Registration** (`/events/[id]/register`): full name, email and mobile (`09` + 9 digits). Errors appear next to each field. Duplicate emails get a friendly message with a link to find the existing ticket.
- **Ticket page** (`/tickets/[code]?k=…`): event, date, time, venue, attendee name, status, ticket code and a QR code that contains only the ticket code. Built for phone screens.
- **Find my ticket** (`/tickets/lookup`): ticket code + email *or* mobile. Any mismatch shows only "Ticket not found".
- **Waitlist**: when an event is full, people can choose to join the waitlist (nobody lands on it without choosing). If the last spot goes while someone is filling in the form, they see "Sorry, this event just filled up" and the button becomes **Join the waitlist**, keeping what they typed. A waitlisted ticket shows the person's place in line (**#2 in line**) and the ticket code, but no QR code. Once staff promote them, the same page shows the QR code.
- **Cancel a registration** from the ticket page ("Can't make it?"): the attendee types their registration email to confirm, so a forwarded ticket link alone can't cancel anyone. The ticket then shows "Cancelled", loses its QR code, and the spot is free again. The same email can register again later.

### Staff (sign-in required)
- **Staff home** (`/staff`): who is signed in, sign-out, and shortcuts. Every staff page has tabs for Home, Check-in, Dashboard and Events.
- **Dashboard** (`/staff/dashboard`): one card per upcoming or current event with capacity (and spots left), confirmed (includes checked in), checked in, waitlisted, cancelled and no-shows (confirmed but not checked in; shown as "–" until the event starts). **Show past events** adds the events that have ended. Each card links to the attendee list, the check-in screen and the CSV export.
- **CSV export** (`/staff/events/[id]/export`, also a button on the attendee list): every registration of one event with name, email, mobile, ticket code, status, waitlist position and the registered / checked-in / cancelled / promoted times in Cebu time. Made for Excel: UTF-8 with a byte order mark (so "Peña" stays "Peña"), mobiles keep their leading 0, times open as real dates, and cells that start with `=`, `+`, `-` or `@` are escaped so Excel never runs them as formulas.
- **Check-in** (`/staff/check-in`): choose an event, then **Scan with camera** (phone or laptop camera, back camera on phones), type the code, or use a USB/phone scanner that types the code and presses Enter. All three go through the same check. After a camera scan the result shows for 2 seconds, then the scanner is ready for the next ticket; a ticket left in front of the camera is read only once. If the camera is blocked, missing or busy, a message says so and typing keeps working. Results:
  - ✓ **Checked in** (green) with the attendee's name
  - ! **Already checked in** (yellow) with the first check-in time
  - ✕ **Invalid ticket** (red) for unknown codes or codes from another event
  - ✕ **On waitlist — not confirmed** and ✕ **Cancelled** (red), both with "Do not let them in"
  - **Undo check-in** on Checked in and Already checked in results, for a wrong scan (with an "Are you sure?" step). The card then shows ↺ **Check-in undone**, and the ticket can be checked in again.
  - A live counter above the code box (**18 / 25 checked in**, with a progress bar). It updates straight after each check-in or undo on this phone, and every 10 seconds from the server, so check-ins on other phones at the door show up too.
- **Events** (`/staff/events`, Organizer only for changes): create (`/staff/events/new`) and edit (`/staff/events/[id]/edit`) title, ticket prefix, description, venue, date, start and end time (Cebu time), capacity, status (**Draft**, **Published**, **Closed**) and an optional **cover image** (JPG, PNG or WebP up to 2 MB, with a preview; replace or remove it any time). Draft and Closed events are hidden from attendees; Closed events take no new registrations, but existing tickets still open and still check in at the door.
- **Cancel any registration** from the attendee list, with an "Are you sure?" step. The list shows when each cancellation happened and who did it (a staff name, or "the attendee"). Checked-in registrations can't be cancelled.
- **Promote from the waitlist** on the attendee list: a waitlist panel shows who is next in line. When a spot is free, **Promote {name}** (with an "Are you sure?" step) moves that person to Confirmed; otherwise it explains that a cancel or a higher capacity is needed first. Waitlisted rows show their place (**Waitlisted #1**), and promoted rows show when and by whom.
- **Emails** (Level 3): after registering, the attendee gets their ticket by email: event details, the QR code as an image inside the email, the ticket code and a link to their ticket page. Someone who joins the waitlist gets their place in line instead (no QR). When staff promote someone, that person gets an email with their new ticket and QR. Emails go out after the page responds, so registering never waits for the mail server, and a mail problem never undoes a registration (it is only logged). Names and titles are escaped before they go into an email. If the mail server says "too many emails", the app waits and retries.
- **Undo check-in** on checked-in rows of the attendee list too. Every undo is written to an audit log, and the row shows "Check-in undone {time} by {staff name}" for each one.
- **Attendee lists** (`/staff/events/[id]`): name, email, mobile, ticket code, registered at, check-in status; totals (registered / capacity, checked in / registered); search by name or ticket code. One row per person.

## Design

QuickCheck uses white cards with softly rounded corners (12–16 px) on a cool light background, thin borders instead of heavy shadows, and Plus Jakarta Sans throughout. Behind the page sits a faint navy dot grid, a quiet nod to the QR code in the logo: strongest at the top, fading out further down, and never behind cards, text or the QR code. With a mouse, the dots near the cursor light up in the accent orange (off on touch screens and for visitors who ask for reduced motion).

| Name | Colour | Used for |
|---|---|---|
| `ink` | `#142433` (the QR navy) | Text, borders, the active staff tab |
| `canvas` | `#F4F7F9` | Page background (a cool gray tinted toward the navy), date tiles, inner panels |
| `accent` | `#F77B13` (the "Check" orange) | The main action button and month labels. Orange text uses the darker `accent-700` so it stays readable |
| `brand` | `#11506A` (the "Quick" blue) | Links |
| Status | green / amber / red | Checked in / Already checked in, waitlist / Invalid, cancelled. Never colour alone: every status also has a word |

- **Type:** Plus Jakarta Sans for everything, IBM Plex Mono only for ticket codes.
- **Logo:** the original QuickCheck artwork, cut into transparent PNGs in `public/brand/` (wordmark, mark, full logo). The favicon is made from the mark.
- **Shared pieces** in `src/shared/ui/`: the logo, the date tile, button / input / card styles (`classes.ts`) and the staff tabs. All colours are set once in `src/app/globals.css`.
- **Mobile first:** every screen was designed at 375 px wide first, then checked on desktop. The check-in result is a full-width coloured banner with the headline in large type, readable at arm's length.

## How the rules are enforced

Every rule is checked on the server. The disabled button and form messages are only conveniences.

| Rule | Where it's enforced |
|---|---|
| Capacity counts only Confirmed + Checked in | `register_attendee()` database function, and the `event_summaries` view |
| Server re-checks capacity when saving | `register_attendee()` counts again at save time |
| One active registration per email per event | Partial unique index `registrations_one_active_email_per_event` (cancelled ones don't block), plus a check in `register_attendee()` |
| Check-in: right event first, then status | `check_in_ticket()` runs the two checks in that order |
| A ticket checks in only once | `check_in_ticket()` returns "already checked in" with the first time |
| Staff pages are staff-only | `src/proxy.ts` (fast cookie check) **and** `requireStaff()` at the top of every staff page and action |
| Ticket lookup never shows another person's details | Ticket pages need a private link key or a matching code + email/mobile; the page never loads email or mobile |
| Only Published events are shown to attendees | `listPublishedEvents()` / `getPublishedEvent()` filter on status; `register_attendee()` refuses anything not Published |
| Event end time after start time, capacity at least 1 | Zod schema in the form action, backed by the table's `events_end_after_start` and capacity check constraints |
| Capacity can't go below the number registered | `save_event()` counts Confirmed + Checked in while the event row is locked (the same lock `register_attendee()` takes, so a registration can't slip in between) |
| Ticket prefix stays stable | Unique per event; `save_event()` refuses to change it once any ticket was issued |
| An event with registrations can't go back to Draft | `save_event()` (close it instead, so ticket holders keep their event page) |
| Cancel frees one spot | Cancelling only changes the status; capacity counts Confirmed + Checked in, so the spot is free at once |
| Checked-in registrations can't be cancelled | `cancel_registration()` refuses them under a row lock, so a cancel and a check-in on the same ticket can't overlap |
| Attendees cancel only their own registration | Private ticket link key **and** a matching registration email, checked again in `cancel_registration()` |
| A cancelled ticket shows "Cancelled" when scanned | `check_in_ticket()` returns the ticket's status after confirming it belongs to the event |
| Waitlist only by choice | `register_attendee()` returns `full` and saves nothing unless the person chose the waitlist (`p_join_waitlist`) |
| Waitlisted tickets don't get in | No QR code on the ticket page, and `check_in_ticket()` returns `waitlisted` |
| Promote takes the first in line, only into a free spot | `promote_next()` locks the event row (the same lock as `register_attendee()`), re-counts Confirmed + Checked in, then takes the oldest waitlisted registration (`registered_at`, then `id`). Two staff pressing Promote at once can't overfill the event |
| Place in line matches who Promote picks | `waitlist_position()` and the attendee list use the same order as `promote_next()` |
| Undo check-in puts the ticket back to Confirmed | `undo_check_in()` locks the ticket row (like `check_in_ticket()`), refuses tickets that aren't checked in or belong to another event, and clears the check-in |
| Every undo is recorded | `undo_check_in()` writes who undid it, when, and the check-in it removed to `audit_logs`, in the same transaction as the status change |
| Only Organizers manage events | `requireOrganizer()` in the event pages and the save action |
| Passwords hashed | bcrypt (cost 12); unknown usernames are compared against a dummy hash so timing doesn't reveal valid usernames |
| No SQL built from user input | All database access goes through the Supabase client or parameterized database functions |

### Two people, one last spot (race conditions)

Every rule that two people could break at the same moment is checked **inside a database function, inside one transaction, while holding a row lock**. The app never counts in JavaScript and then writes; it calls one function that counts and writes together.

| Race | Lock | What the loser gets |
|---|---|---|
| Two people register for the last spot | `register_attendee()` starts with `SELECT … FROM events WHERE id = … FOR UPDATE`, locking **that event's row** until its registration is saved. The second request waits, then counts again with the first one included. | "Sorry, this event just filled up. You can join the waitlist instead." (or Waitlisted, if they chose the waitlist) |
| A registration and a waitlist promotion | `promote_next()` takes the same event-row lock, so a new registration and a promotion can't both take one free spot. | No free spot |
| Capacity edit vs. registration | `save_event()` takes the same lock, so capacity can't drop below the count while someone is being added. | "Capacity can't go below N" |
| Two staff phones scan the same ticket | `check_in_ticket()` locks **the ticket's row** (`FOR UPDATE`). The second scan waits, then sees it already checked in. | "Already checked in" with the first time |
| Undo and scan at once | `undo_check_in()` locks the same ticket row. | Each sees the other's result |
| One person double-submits the form | A unique index allows one active registration per email per event; a second insert fails and the function returns "duplicate". | "This email is already registered for this event" |

Row locks were chosen over "check, then insert" in the app because only the database can see every request at once. The lock is held for a few milliseconds per registration, so normal traffic doesn't notice it.

**How it was tested:** `node scripts/race-test.mjs` creates a throwaway event with one spot, fires 20 truly simultaneous requests at the real functions (each its own HTTP call and transaction), checks the results, and deletes everything it made. It passed three runs in a row:

- 20 people register for the last spot at once: 1 `ok`, 19 `full`.
- The same with the waitlist allowed: 1 `ok`, 19 `waitlisted`, and exactly 1 confirmed row in the database.
- 20 phones check in the same ticket at once: 1 `checked_in`, 19 `already_checked_in`, all reporting the same first check-in time.
- The same email submitted 20 times at once: 1 `ok`, 19 `duplicate`.

The full app path was tested too: two browser windows submitted the registration form for the last spot at the same moment. One got its ticket, the other "Sorry, this event just filled up. You can join the waitlist instead."

### Ticket codes and private ticket links

- **Codes** look like `CDM-7K3P9Q`: the event's prefix plus 6 random characters from a 31-character alphabet with no look-alikes (no `0/O/1/I/L`). They are made with `gen_random_bytes` and rejection sampling, so every character is equally likely (about 887 million combinations per event).
- **Ticket links** carry a key (`?k=…`), an HMAC-SHA256 of the ticket code signed with a server secret. A guessed or edited code has no valid key, so it shows "Ticket not found" without touching the database. People who lose the link use the lookup page.

### Who can reach the database

The browser never talks to Supabase. Row Level Security is **on with no policies**, and table privileges are revoked from the public `anon` and `authenticated` roles, so the publishable key can read nothing. Only the Next.js server, using the secret key in files marked `server-only`, can read or write.

**Cover images** are stored in the `event-images` Storage bucket. It is public to *view* (event covers are public anyway), but it has no upload policies, so only the server can add or delete files. The save action checks each upload itself before storing it: the type is read from the file's first bytes (JPG, PNG or WebP), and the size must be 2 MB or less. The bucket enforces the same limits again. Replacing or removing a cover deletes the old file.

## Data model

```
staff_users                 events                        registrations
───────────                 ──────                        ─────────────
id            uuid PK       id           uuid PK          id             uuid PK
name          text          code_prefix  text (CDM)       event_id       uuid → events.id
username      text unique   title        text             full_name      text
password_hash text (bcrypt) description  text             email          text (lower-case)
role          organizer |   venue        text             mobile         text ^09\d{9}$
              door_staff    starts_at    timestamptz      ticket_code    text unique
created_at    timestamptz   ends_at      timestamptz      status         confirmed | checked_in |
                            capacity     int ≥ 1                         waitlisted | cancelled
                            status       draft |          registered_at  timestamptz
                                         published |      checked_in_at  timestamptz
                                         closed           checked_in_by  uuid → staff_users.id
                            created_at   timestamptz      cancelled_at   timestamptz
                                                          cancelled_by   uuid → staff_users.id (null = attendee)
                                                          promoted_at    timestamptz
                                                          promoted_by    uuid → staff_users.id

audit_logs
──────────
id              bigint PK
action          undo_check_in
registration_id uuid → registrations.id
staff_id        uuid → staff_users.id
details         jsonb (the check-in that was undone: time and staff)
created_at      timestamptz
```

- **`event_summaries`** (view): every event plus `taken` (Confirmed + Checked in), `checked_in`, `waitlisted` and `cancelled` counts. The dashboard, the attendee list header and the check-in counter all read it, so they always agree. No-shows are `taken - checked_in` once the event has started.
- **Constraints:** `ends_at > starts_at`, `capacity ≥ 1`, lower-case email, mobile format, unique ticket code, one active registration per email per event.
- **Times** are `timestamptz` (an exact moment in time). Seed data is written in `+08:00`, and every screen formats times in `Asia/Manila`, whatever the server's or the phone's own time zone.

## Project structure

The code is organized by **vertical slices**: each feature from the activity brief lives in its own folder, with its database queries, server actions, validation and UI together.

```
src/
  app/            Routes only. Each page.tsx reads the URL and renders a slice's component.
  features/       One folder per feature (slice):
    events/         01 Event list and details
    registration/   02 Registration form
    tickets/        03 Ticket page, QR code, ticket lookup
    staff-auth/     04 Staff sign-in, session cookie
    check-in/       05 Check-in screen (11 undo check-in)
    attendees/      06 Attendee list (09 staff cancel, 08 waitlist promote)
    event-management/ 07 Create, edit and close events
    dashboard/      10 Staff dashboard and CSV export
  shared/         Code used by 2+ slices: Supabase client, settings, Cebu-time formatting, ticket links,
                  and ui/ (logo, date tile, shared styles, staff tabs).
  proxy.ts        Fast sign-in check that sends signed-out visitors away from /staff pages.
scripts/
  upload-seed-images.mjs  Uploads the demo cover photos to Storage and links them to the seed events.
  race-test.mjs           Fires simultaneous registrations and check-ins at the database to prove only one wins.
supabase/
  migrations/     Tables, constraints and the database functions that enforce the rules.
  seed.sql        Demo events, registrations and staff accounts.
  seed-images/    Demo cover photos (from Unsplash, see CREDITS.md), uploaded by scripts/upload-seed-images.mjs.
```

Inside a slice:

| File | Holds |
|---|---|
| `queries.ts` | Database reads (server-only) |
| `actions.ts` | Server actions that change data |
| `schema.ts` | Zod validation, shared by form errors and server checks |
| `components/` | The slice's UI |

**Rules:** a slice may use another slice's public `queries.ts` (registration reads the event it registers for) and the `requireStaff()` gate from `staff-auth`, but never imports another slice's components or actions; code two slices both need moves to `shared/`. Every file that touches the database starts with `import "server-only"`, so the build fails if it is ever imported into browser code.

## Known limitations

- **The dashboard isn't live.** Its counts are fresh each time the page loads; only the check-in screen counter refreshes by itself (every 10 seconds).
- **Excel shows `########` in the time columns** until the column is widened (double-click the column border). They are real date-times, so they sort and filter correctly.
- **No automatic promotion.** Staff promote people from the waitlist by hand; the promoted person then gets an email and sees the QR code on their ticket page. There is no SMS.
- **Events are one day long.** The form takes one date with a start and end time, as in the brief; events that run past midnight aren't supported.
- **Emails go to a sandbox.** For the review, every email lands in a Mailtrap test inbox, not a real one. Sending to real people would need a sending service (for example Resend or Postmark) and a verified domain. Mailtrap's free plan accepts about one email per second; the retry covers short bursts.
- **Camera scanning needs HTTPS on phones.** Browsers only allow the camera on secure pages. The deployed link is HTTPS; locally, `localhost` counts as secure on a laptop, but a phone on the dev server's Network address does not get the camera (typing the code still works).
- **No rate limiting** on ticket lookup and check-in (Level 3 item 14 is not built). Ticket codes are random and ticket links are signed, so guessing is still impractical.
- **The audit log covers undo check-in only.** Roles (Organizer and Door staff) are in place, but item 16's full audit log of every key action is not built.
- **The live demo shares one database.** Anyone testing the live link changes the same demo data; to reset it, delete the rows in `audit_logs` and `registrations`, then run `supabase/seed.sql` again.
- **"Not found" pages return HTTP 200**, not 404. Next.js 16 streams pages, and the status code is sent before the page knows the event or ticket is missing. Visitors still see the correct message.
- **Sessions are stateless** (signed cookie, 8 hours). Signing out deletes the cookie. A deleted staff account is refused on the next page load because `requireStaff()` checks the database.
- **`CHECKIN_EVENT_DAY_ONLY` is `false` by default** so check-in can be tested on any day. Set it to `true` for the real event.

## Acceptance checklist

All 22 checks re-run together on Nov 30, 2026, after Level 2 was finished, and again after the QuickCheck redesign, against the seed data on a phone-sized screen (375 × 812). The production build, TypeScript and ESLint pass.

### Level 1

| # | Check | Result |
|---|---|---|
| 1 | Register for Cebu Dev Meetup 2026 on a phone-sized screen and see a ticket with a QR code | ✅ Pass |
| 2 | Scan the QR with any phone QR app: it shows the same ticket code | ✅ Pass (decoded from a screenshot of the ticket page: `CDM-JYT7UX`, same as shown) |
| 3 | Refresh the browser, then find the ticket again with ticket code + email | ✅ Pass |
| 4 | A wrong ticket code or wrong email shows "Ticket not found" and no details | ✅ Pass (both cases) |
| 5 | Register the same email twice for one event: the second attempt is blocked | ✅ Pass ("This email is already registered for this event") |
| 6 | Submit the form with a bad email and a 10-digit mobile number: both show errors | ✅ Pass (an error under each field) |
| 7 | Open the seeded full event: it shows "Full" and the Register button is disabled | ✅ Pass (React Study Jam: "Full", "0 of 5 spots left", a disabled **Register · Full** button, with **Join the waitlist** below it for Level 2) |
| 8 | Open a staff page while signed out: you are sent to the sign-in page | ✅ Pass (`/staff/check-in` and `/staff/events/…`) |
| 9 | Check in a valid ticket: green "Checked in" with the name | ✅ Pass |
| 10 | Check in the same ticket again: yellow "Already checked in" with the first time | ✅ Pass |
| 11 | Enter a made-up code, and a real code from a different event: both show "Invalid ticket" | ✅ Pass (`CDM-999999` and `PYC-H9TQ2Z`) |
| 12 | The attendee list shows correct registered and checked-in totals | ✅ Pass (3 / 30 registered, 1 / 3 checked in after the tests above; the check-in screen counter showed the same 1 / 3) |

### Level 2

| # | Check | Result |
|---|---|---|
| 1 | Create a Draft event: attendees cannot see it. Publish it: it appears | ✅ Pass (hidden from the list and its link shows "Event not found"; listed once Published) |
| 2 | Try to save an event whose end time is before its start time: blocked | ✅ Pass ("End time must be after the start time.") |
| 3 | Try to lower capacity below the number registered: blocked with a message | ✅ Pass (React Study Jam, 5 registered, capacity 4: "5 people are already registered, so capacity can't go below 5.") |
| 4 | Fill an event, then join the waitlist and see your position | ✅ Pass (React Study Jam: joined as #3 in line, ticket code shown, no QR. Also, with the form open while the last spot went: "Sorry, this event just filled up", then **Join the waitlist** gave #1 in line) |
| 5 | Scan a waitlisted ticket: "On waitlist — not confirmed" | ✅ Pass (`RSJ-6QJM4P` as the door-staff account: red card, "Do not let them in") |
| 6 | Cancel one confirmed registration: spots left goes up by 1; scanning it shows "Cancelled" | ✅ Pass (`CDM-7K3P9Q` cancelled by the attendee: 28 → 29 of 30 spots left; `CDM-X8N4WE` cancelled by staff scans as red "Cancelled") |
| 7 | Promote the first waitlisted person: they now check in successfully | ✅ Pass (with no spot free, Promote isn't offered; after cancelling `RSJ-4H7KQ2`, **Promote Nico Fernandez** confirmed `RSJ-6QJM4P`, the rest moved up to #1 and #2, and the scan showed green "Checked in") |
| 8 | Try to cancel a checked-in registration: blocked | ✅ Pass (`PYC-3VJ6MA`: the list shows "Checked in: can't be cancelled", and `cancel_registration()` returns `checked_in`) |
| 9 | Undo a check-in: the ticket can be checked in again, and the undo is recorded | ✅ Pass (as door staff, `CDM-7K3P9Q`: Undo on the green card showed "Check-in undone", the next scan was green "Checked in" again, not "Already"; Undo from the attendee list too. The row lists both undos with time and "Demo Door Staff", and `audit_logs` has both entries with the removed check-in) |
| 10 | Dashboard counts match the attendee list. CSV export opens correctly in Excel | ✅ Pass (every dashboard count matched the attendee list for all 4 events, including Cancelled after a test cancel. The counter went 0 → 1 / 2 on a scan, 2 / 2 within 10 seconds of a check-in from another device, and back to 1 / 2 on undo. The CSV opened in Excel 16 with 10 columns: "Peña" intact, mobiles with their leading 0, times as dates, and a test name starting with `=HYPERLINK(` shown as text, not a formula) |

### Level 3

Level 3 asks for at least 3 of its 6 items; this project did 12, 13, 15 and 17. Checks that belong to the items not built (14 and 16) are marked as such.

| # | Item | Check | Result |
|---|---|---|---|
| 1 | 12 | Scan a ticket from another phone's screen with the camera: correct result, then ready for the next scan | ✅ Pass on a laptop browser (camera fed a real ticket QR): `CDM-7K3P9Q` checked in green, the counter went to 1 / 2, and 2 seconds later the scanner was ready again. Held in view for 8 seconds, the same ticket was sent only once; a different code shown next was read automatically ("Invalid ticket"). Blocked camera: clear message, typing still checks in. ⏳ Phone-to-phone on the live HTTPS link still to be checked (see row 7) |
| 2 | 13 | Two browsers register for the last spot at the same moment: only one gets it | ✅ Pass (two browser windows, same moment: one got ticket `RCB-Y8RQV8`, the other "Sorry, this event just filled up. You can join the waitlist instead." Database level: 20 simultaneous registrations for 1 spot, 1 `ok` and 19 `full`, three runs in a row; see `scripts/race-test.mjs`) |
| 3 | 13 | Two devices check in the same ticket at the same moment: only one says "Checked in" | ✅ Pass (20 simultaneous check-ins of one ticket: 1 `checked_in`, 19 `already_checked_in`, all with the same first check-in time, three runs in a row) |
| 4 | 14 | Guess a sequential or edited ticket code: never valid | ➖ Item 14 not built (no rate limiting). The code side holds anyway: codes are 6 random characters, so `CDM-999999` showed "Invalid ticket" (Level 1 check 11), and an edited ticket link has no valid signed key, so it shows "Ticket not found" |
| 5 | 15 | Registration and waitlist-promotion emails arrive in the sandbox inbox with the QR or ticket link | ✅ Pass (Mailtrap sandbox received: "Your ticket" for Cebu Dev Meetup 2026 and for Cebu UX & Design Night, each with the QR image, code and "Open your ticket" link; "You're on the waitlist" for React Study Jam with the place in line; and, after staff promoted Nico Fernandez, "A spot opened up: your ticket for React Study Jam" with the QR and link) |
| 6 | 16 | Door staff cannot create or edit events; Organizer can | ➖ Item 16 not built (no full audit log). The role check exists: event pages and the save action call `requireOrganizer()`, which sends door staff back to the staff home |
| 7 | 17 | The deployed link works on a phone over HTTPS, including the camera | ✅ Deployed at https://quick-check-alpha.vercel.app over HTTPS. Checked live on Dec 1, 2026: event list, photos and seat counts load; a staff page while signed out goes to sign-in; registering gave ticket `CDM-GYRKPF` with its QR code, and the server log showed the ticket email sent (the test registration was then deleted). ⏳ Camera scan from a phone on the live link still to be checked |

