import { requireStaff } from "@/features/staff-auth/session";
import { env } from "@/shared/env";
import { formatDate, formatTimeRange } from "@/shared/time";
import { getCheckInCounts, listCheckInEvents } from "../queries";
import { CheckInForm } from "./CheckInForm";

export async function CheckInScreen({ eventId }: { eventId: string | undefined }) {
  await requireStaff(); // the real access check for this page
  const events = await listCheckInEvents();
  const selected = events.find((e) => e.id === eventId);
  const counts = selected ? await getCheckInCounts(selected.id) : null;

  return (
    <div className="space-y-6">
      {/* A plain GET form: picking an event puts ?event=… in the URL, so a refresh keeps it. */}
      <form method="get" className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <label htmlFor="event" className="mb-1 block text-sm font-semibold text-gray-800">
          Event
        </label>
        <div className="flex gap-2">
          <select
            id="event"
            name="event"
            defaultValue={selected?.id ?? ""}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-blue-600"
          >
            <option value="" disabled>
              Choose an event…
            </option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} — {formatDate(e.starts_at)}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="shrink-0 rounded-lg border border-gray-300 bg-white px-4 py-2.5 font-semibold hover:bg-gray-50"
          >
            Open
          </button>
        </div>
      </form>

      {selected && counts ? (
        <section aria-labelledby="checkin-heading" className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 id="checkin-heading" className="text-lg font-bold">
            {selected.title}
          </h2>
          <p className="mb-4 text-sm text-gray-600">
            {formatDate(selected.starts_at)} · {formatTimeRange(selected.starts_at, selected.ends_at)} (Cebu time)
            {env.CHECKIN_EVENT_DAY_ONLY && " · Check-in on event day only"}
          </p>
          {/* key: switching events gives a fresh form with no old result showing */}
          <CheckInForm key={selected.id} eventId={selected.id} initialCounts={counts} />
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-600">
          Choose an event to start checking people in.
        </p>
      )}
    </div>
  );
}
