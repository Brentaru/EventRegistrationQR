import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/features/staff-auth/session";
import { formatDate, formatDateTime, formatTimeRange } from "@/shared/time";
import { getStaffEvent, listRegistrations, type Registration } from "../queries";
import { attendeeTotals, matchesSearch, waitlistOrder } from "../totals";
import { CancelRegistrationButton } from "./CancelRegistrationButton";
import { EventStatusBadge } from "./EventStatusBadge";
import { PromoteButton } from "./PromoteButton";
import { UndoCheckInButton } from "./UndoCheckInButton";

const STATUS: Record<Registration["status"], { label: string; className: string }> = {
  confirmed: { label: "Not checked in", className: "bg-slate-100 text-slate-800 ring-slate-500/20" },
  checked_in: { label: "Checked in", className: "bg-emerald-50 text-emerald-800 ring-emerald-600/20" },
  waitlisted: { label: "Waitlisted", className: "bg-amber-50 text-amber-900 ring-amber-600/30" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-800 ring-red-600/20" },
};

function StatusBadge({ row, position }: { row: Registration; position?: number }) {
  const s = STATUS[row.status];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${s.className}`}
    >
      {s.label}
      {position !== undefined && ` #${position}`}
    </span>
  );
}

function PromotedNote({ row }: { row: Registration }) {
  if (!row.promoted_at) return null;
  return (
    <p className="mt-1 text-xs text-slate-600">
      Promoted from waitlist {formatDateTime(row.promoted_at)}
      {row.promoted_by_name && ` by ${row.promoted_by_name}`}
    </p>
  );
}

/** Each undone check-in, from the audit log: who and when. */
function UndoNotes({ row }: { row: Registration }) {
  return row.undos.map((u) => (
    <p key={u.at} className="mt-1 text-xs text-slate-600">
      Check-in undone {formatDateTime(u.at)} by {u.by}
    </p>
  ));
}

/** Who is waiting, and the Promote button when a spot is free. */
function WaitlistPanel({ eventId, waitlist, spotsFree, ended }: {
  eventId: string;
  waitlist: Registration[];
  spotsFree: number;
  ended: boolean;
}) {
  if (waitlist.length === 0) return null;
  const next = waitlist[0];
  return (
    <section aria-labelledby="waitlist-heading" className="rounded-xl border border-amber-300 bg-amber-50 p-4">
      <h2 id="waitlist-heading" className="font-semibold text-amber-950">
        Waitlist · {waitlist.length} waiting
      </h2>
      <p className="mt-1 text-sm text-amber-950">
        Next in line: <span className="font-semibold">{next.full_name}</span>{" "}
        <span className="font-mono">{next.ticket_code}</span>, waiting since {formatDateTime(next.registered_at)}
      </p>
      <div className="mt-3">
        {ended ? (
          <p className="text-sm text-slate-700">The event has ended, so no one can be promoted.</p>
        ) : spotsFree > 0 ? (
          <>
            <p className="mb-2 text-sm font-semibold text-emerald-800">
              {spotsFree} {spotsFree === 1 ? "spot is" : "spots are"} free.
            </p>
            <PromoteButton eventId={eventId} name={next.full_name} />
          </>
        ) : (
          <p className="text-sm text-slate-700">
            No free spot. Once someone cancels or the capacity goes up, you can promote the next person here.
          </p>
        )}
      </div>
    </section>
  );
}

function CancelledNote({ row }: { row: Registration }) {
  if (row.status !== "cancelled" || !row.cancelled_at) return null;
  return (
    <p className="mt-1 text-xs text-slate-600">
      Cancelled {formatDateTime(row.cancelled_at)} by {row.cancelled_by_name ?? "the attendee"}
    </p>
  );
}

/** Cancel for Confirmed and Waitlisted; checked-in rows get Undo check-in and say why they can't be cancelled. */
function RowAction({ eventId, row }: { eventId: string; row: Registration }) {
  if (row.status === "confirmed" || row.status === "waitlisted") {
    return <CancelRegistrationButton eventId={eventId} ticketCode={row.ticket_code} name={row.full_name} />;
  }
  if (row.status === "checked_in") {
    return (
      <div className="space-y-1">
        <UndoCheckInButton eventId={eventId} ticketCode={row.ticket_code} name={row.full_name} />
        <p className="text-xs text-slate-500">Checked in: can&apos;t be cancelled</p>
      </div>
    );
  }
  return null;
}

function Stat({ label, value, of }: { label: string; value: number; of: number }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-900/5">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-ink">
        {value} <span className="text-lg font-semibold text-slate-400">/ {of}</span>
      </p>
    </div>
  );
}

type Props = {
  eventId: string;
  q: string;
  saved?: "created" | "updated";
  cancelled?: string;
  promoted?: string;
  undone?: string;
};

export async function AttendeeList({ eventId, q, saved, cancelled, promoted, undone }: Props) {
  const staff = await requireStaff(); // the real access check: this page shows emails and mobile numbers
  const event = await getStaffEvent(eventId);
  if (!event) notFound();

  const rows = await listRegistrations(event.id);
  const { registered, checkedIn } = attendeeTotals(rows); // totals always cover the whole event
  const shown = rows.filter((r) => matchesSearch(r, q));
  const searching = q.trim() !== "";
  const waitlist = waitlistOrder(rows);
  const positionOf = new Map(waitlist.map((r, i) => [r.id, i + 1]));
  const promotedRow = promoted ? rows.find((r) => r.ticket_code === promoted) : undefined;
  const undoneRow = undone ? rows.find((r) => r.ticket_code === undone) : undefined;

  return (
    <div className="space-y-5">
      {saved && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          <span aria-hidden="true">✓ </span>
          {saved === "created" ? "Event created." : "Changes saved."}
        </p>
      )}
      {cancelled && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          <span aria-hidden="true">✓ </span>
          Registration <span className="font-mono">{cancelled}</span> cancelled. Its spot is free again.
        </p>
      )}
      {undoneRow && (
        <p role="status" className="rounded-lg border border-brand-200 bg-brand-50 p-3 text-sm font-semibold text-brand-950">
          <span aria-hidden="true">↺ </span>
          Check-in undone for {undoneRow.full_name} (<span className="font-mono">{undoneRow.ticket_code}</span>). The
          ticket can be checked in again, and the undo is recorded on their row.
        </p>
      )}
      {promotedRow && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
          <span aria-hidden="true">✓ </span>
          {promotedRow.full_name} (<span className="font-mono">{promotedRow.ticket_code}</span>) is off the waitlist and
          confirmed. Their ticket now has a QR code and checks in at the door.
        </p>
      )}

      <div>
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{event.title}</h1>
            <EventStatusBadge event={event} />
          </div>
          <div className="flex flex-wrap gap-2">
            {/* A plain link: the route sends the file as a download. */}
            <a
              href={`/staff/events/${event.id}/export`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Export CSV
            </a>
            {staff.role === "organizer" && (
              <Link
                href={`/staff/events/${event.id}/edit`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50"
              >
                Edit event
              </Link>
            )}
          </div>
        </div>
        <p className="text-sm text-slate-600">
          {formatDate(event.starts_at)} · {formatTimeRange(event.starts_at, event.ends_at)} (Cebu time) · {event.venue}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Registered / capacity" value={registered} of={event.capacity} />
        <Stat label="Checked in / registered" value={checkedIn} of={registered} />
      </div>

      <WaitlistPanel
        eventId={event.id}
        waitlist={waitlist}
        spotsFree={Math.max(event.capacity - registered, 0)}
        ended={new Date(event.ends_at) <= new Date()}
      />

      {/* Plain GET form: the search goes in the URL (?q=…), so it survives a refresh. */}
      <form method="get" role="search" className="flex gap-2">
        <label htmlFor="q" className="sr-only">
          Search by name or ticket code
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search name or ticket code"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-offset-1 focus:outline-brand-600"
        />
        <button type="submit" className="shrink-0 rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700">
          Search
        </button>
      </form>

      <p className="text-sm text-slate-600" aria-live="polite">
        {searching ? (
          <>
            {shown.length} of {rows.length} {rows.length === 1 ? "registration" : "registrations"} match &ldquo;{q.trim()}&rdquo;.{" "}
            <Link href={`/staff/events/${event.id}`} className="font-medium text-brand-700 hover:underline">
              Clear search
            </Link>
          </>
        ) : (
          <>
            {rows.length} {rows.length === 1 ? "registration" : "registrations"}
          </>
        )}
      </p>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-slate-600">
          {searching ? "No one matches that search." : "No one has registered yet."}
        </p>
      ) : (
        <>
          {/* Phones: one card per person */}
          <ul className="space-y-3 md:hidden">
            {shown.map((r) => (
              <li key={r.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{r.full_name}</p>
                  <StatusBadge row={r} position={positionOf.get(r.id)} />
                </div>
                <p className="font-mono text-sm">{r.ticket_code}</p>
                <dl className="mt-2 grid grid-cols-[6.5rem_1fr] gap-x-2 gap-y-0.5 text-sm">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="break-all">{r.email}</dd>
                  <dt className="text-slate-500">Mobile</dt>
                  <dd>{r.mobile}</dd>
                  <dt className="text-slate-500">Registered</dt>
                  <dd>{formatDateTime(r.registered_at)}</dd>
                  {r.checked_in_at && (
                    <>
                      <dt className="text-slate-500">Checked in</dt>
                      <dd>{formatDateTime(r.checked_in_at)}</dd>
                    </>
                  )}
                </dl>
                <CancelledNote row={r} />
                <PromotedNote row={r} />
                <UndoNotes row={r} />
                <div className="mt-3">
                  <RowAction eventId={event.id} row={r} />
                </div>
              </li>
            ))}
          </ul>

          {/* Tablets and computers: a table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3">Name</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Mobile</th>
                  <th scope="col" className="px-4 py-3">Ticket code</th>
                  <th scope="col" className="px-4 py-3">Registered at</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium">{r.full_name}</td>
                    <td className="px-4 py-3">{r.email}</td>
                    <td className="whitespace-nowrap px-4 py-3">{r.mobile}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono">{r.ticket_code}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(r.registered_at)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge row={r} position={positionOf.get(r.id)} />
                      {r.checked_in_at && (
                        <p className="mt-1 whitespace-nowrap text-xs text-slate-600">{formatDateTime(r.checked_in_at)}</p>
                      )}
                      <CancelledNote row={r} />
                      <PromotedNote row={r} />
                      <UndoNotes row={r} />
                    </td>
                    <td className="px-4 py-3">
                      <RowAction eventId={event.id} row={r} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
