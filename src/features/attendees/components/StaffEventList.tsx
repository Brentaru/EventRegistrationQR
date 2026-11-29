import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { formatDate, formatTimeRange } from "@/shared/time";
import { listStaffEvents } from "../queries";

const STATUS_LABEL = { draft: "Draft", published: "Published", closed: "Closed" } as const;

export async function StaffEventList() {
  await requireStaff(); // the real access check for this page
  const events = await listStaffEvents();
  const now = new Date();

  return (
    <ul className="space-y-3">
      {events.map((e) => {
        const ended = new Date(e.ends_at) <= now;
        return (
          <li key={e.id}>
            <Link
              href={`/staff/events/${e.id}`}
              className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:border-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-lg font-semibold">{e.title}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {ended ? "Ended" : STATUS_LABEL[e.status]}
                </p>
              </div>
              <p className="text-sm text-gray-600">
                {formatDate(e.starts_at)} · {formatTimeRange(e.starts_at, e.ends_at)}
              </p>
              <p className="mt-2 text-sm">
                <span className="font-semibold">{e.taken}</span> / {e.capacity} registered ·{" "}
                <span className="font-semibold">{e.checked_in}</span> checked in
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
