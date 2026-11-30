import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { dateParts, formatTimeRange } from "@/shared/time";
import { ui } from "@/shared/ui/classes";
import { listStaffEvents } from "../queries";
import { EventStatusBadge } from "./EventStatusBadge";

export async function StaffEventList() {
  const staff = await requireStaff(); // the real access check for this page
  const events = await listStaffEvents();
  const canManage = staff.role === "organizer";
  const now = new Date();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={ui.pageTitle}>Events</h1>
          <p className="mt-2 text-ink/70">Pick an event to see who registered.</p>
        </div>
        {canManage && (
          <Link href="/staff/events/new" className={ui.btnPrimary}>
            + New event
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <p className="border-y border-ink/15 py-8 text-ink/70">No events yet.</p>
      ) : (
        <ul className="border-t-2 border-ink">
          {events.map((e) => {
            const { month, day, weekday } = dateParts(e.starts_at);
            const ended = new Date(e.ends_at) <= now;
            return (
              <li key={e.id} className="grid grid-cols-[4rem_1fr] gap-4 border-b border-ink/15 py-4 sm:grid-cols-[5rem_1fr]">
                <p className={`font-display leading-none ${ended ? "text-ink/45" : ""}`} aria-hidden="true">
                  <span className="block text-5xl font-bold">{day}</span>
                  <span className={`block text-lg font-semibold uppercase tracking-wider ${ended ? "" : "text-accent-700"}`}>
                    {month}
                  </span>
                  <span className="block text-base font-medium uppercase tracking-wider text-ink/50">{weekday}</span>
                </p>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <Link
                      href={`/staff/events/${e.id}`}
                      className="font-display text-2xl font-bold uppercase leading-[1.05] decoration-accent-500 decoration-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                    >
                      {e.title}
                    </Link>
                    <EventStatusBadge event={e} now={now} />
                  </div>
                  <p className="mt-1 text-sm text-ink/70">
                    <span className="sr-only">{`${weekday} ${month} ${day}, `}</span>
                    {formatTimeRange(e.starts_at, e.ends_at)} · {e.venue}
                  </p>
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">{e.taken}</span> / {e.capacity} registered ·{" "}
                    <span className="font-semibold">{e.checked_in}</span> checked in
                    {e.waitlisted > 0 && (
                      <>
                        {" "}· <span className="font-semibold text-amber-800">{e.waitlisted}</span> waitlisted
                      </>
                    )}
                  </p>
                  <p className="mt-2 flex gap-5 text-sm">
                    <Link href={`/staff/events/${e.id}`} className={ui.link}>
                      Attendee list
                    </Link>
                    {canManage && (
                      <Link href={`/staff/events/${e.id}/edit`} className={ui.link}>
                        Edit event
                      </Link>
                    )}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
