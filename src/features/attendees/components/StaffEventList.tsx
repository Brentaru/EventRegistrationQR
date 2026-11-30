import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { formatDate, formatTimeRange } from "@/shared/time";
import { listStaffEvents } from "../queries";
import { EventStatusBadge } from "./EventStatusBadge";
import { DateTile } from "@/shared/ui/DateTile";

export async function StaffEventList() {
  const staff = await requireStaff(); // the real access check for this page
  const events = await listStaffEvents();
  const canManage = staff.role === "organizer";

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-bold">Events</h1>
          <p className="text-slate-600">Pick an event to see who registered.</p>
        </div>
        {canManage && (
          <Link
            href="/staff/events/new"
            className="rounded-lg bg-brand-600 px-4 py-2.5 font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            + New event
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-600">No events yet.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((e) => (
            <li key={e.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
              <Link
                href={`/staff/events/${e.id}`}
                className="flex gap-4 p-4 hover:bg-brand-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600"
              >
                <DateTile date={e.starts_at} muted={new Date(e.ends_at) <= new Date()} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                    <p className="font-display text-lg font-semibold leading-snug">{e.title}</p>
                    <EventStatusBadge event={e} />
                  </div>
                  <p className="text-sm text-slate-600">
                    {formatDate(e.starts_at)} · {formatTimeRange(e.starts_at, e.ends_at)}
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
                </div>
              </Link>
              <div className="flex gap-4 border-t border-slate-100 bg-canvas/60 px-4 py-2.5 text-sm font-semibold">
                <Link href={`/staff/events/${e.id}`} className="text-brand-700 hover:underline">
                  Attendee list
                </Link>
                {canManage && (
                  <Link href={`/staff/events/${e.id}/edit`} className="text-brand-700 hover:underline">
                    Edit event
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
