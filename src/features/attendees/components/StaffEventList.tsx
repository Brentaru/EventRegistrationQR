import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { formatDate, formatTimeRange } from "@/shared/time";
import { listStaffEvents } from "../queries";
import { EventStatusBadge } from "./EventStatusBadge";

export async function StaffEventList() {
  const staff = await requireStaff(); // the real access check for this page
  const events = await listStaffEvents();
  const canManage = staff.role === "organizer";

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-bold">Events</h1>
          <p className="text-gray-600">Pick an event to see who registered.</p>
        </div>
        {canManage && (
          <Link
            href="/staff/events/new"
            className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            + New event
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-600">No events yet.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((e) => (
            <li key={e.id} className="rounded-xl border border-gray-200 bg-white shadow-sm">
              <Link
                href={`/staff/events/${e.id}`}
                className="block rounded-t-xl p-4 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <p className="text-lg font-semibold">{e.title}</p>
                  <EventStatusBadge event={e} />
                </div>
                <p className="text-sm text-gray-600">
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
              </Link>
              <div className="flex gap-4 border-t border-gray-100 px-4 py-2 text-sm font-medium">
                <Link href={`/staff/events/${e.id}`} className="text-blue-700 hover:underline">
                  Attendee list
                </Link>
                {canManage && (
                  <Link href={`/staff/events/${e.id}/edit`} className="text-blue-700 hover:underline">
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
