# Event Registration with QR Check-in

Attendees browse events, register and get a QR ticket. Door staff check them in by ticket code.

**Level targeted:** Level 1 (aiming for Level 2)
**Stack:** Next.js 16 (App Router, TypeScript) · Tailwind CSS · Supabase Postgres · Zod · bcrypt · Vercel

> Work in progress. Setup, data model, features and the acceptance checklist will be filled in as each part is built.

## Project structure

The code is organized by **vertical slices**: each feature from the activity brief lives in its own folder, with its database queries, server actions, validation and UI together.

```
src/
  app/            Routes only. Each page.tsx reads the URL and renders a slice's component.
  features/       One folder per feature (slice). Files appear as a slice needs them:
    events/         01 Event list and details
    registration/   02 Registration form
    tickets/        03 Ticket page, QR code, ticket lookup
    staff-auth/     04 Staff sign-in, session cookie
    check-in/       05 Check-in screen
    attendees/      06 Attendee list
  shared/         Code used by 2+ slices: Supabase client, settings, Cebu-time formatting, UI.
  proxy.ts        Fast sign-in check that sends signed-out visitors away from /staff pages.
supabase/
  migrations/     Tables, constraints and the register/check-in database functions.
  seed.sql        Demo events, registrations and staff account.
```

Inside a slice:

| File | Holds |
|---|---|
| `queries.ts` | Database reads (server-only) |
| `actions.ts` | Server actions that change data |
| `schema.ts` | Zod validation, shared by form errors and server checks |
| `components/` | The slice's UI |

**Rules:** a slice may use another slice's public `queries.ts` (registration reads the event it registers for) and the `requireStaff()` gate from `staff-auth`, but never imports another slice's components or actions; code two slices both need moves to `shared/`. And every file that touches the database starts with `import "server-only"`, so the build fails if it is ever imported into browser code.

## Demo staff login

| Username | Password | Role |
|---|---|---|
| `organizer` | `CebuDev2026!` | Organizer |

The password is stored as a bcrypt hash (cost 12) in `staff_users.password_hash`, never as plain text.

## Database setup

1. Create a Supabase project.
2. Run the files in `supabase/migrations/` in order (SQL Editor or `supabase db push`).
3. Run `supabase/seed.sql` to load the demo data.
4. Copy `.env.example` to `.env.local` and fill in the values.

### Seed data

| Event | Capacity | Seeded | Purpose |
|---|---|---|---|
| Cebu Dev Meetup 2026 (Dec 12) | 30 | 2 registered | Main demo event |
| Cebu UX & Design Night (Jan 16) | 50 | 0 | Second event |
| React Study Jam (Dec 19) | 5 | 5 registered | Shows **Full** |
| Python Cebu Meetup (Nov 8) | 40 | 2 (1 checked in) | Shows **Ended** |
