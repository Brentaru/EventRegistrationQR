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
      <form method="get" className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <label htmlFor="event" className="mb-1 block text-sm font-semibold text-slate-800">
          Event
        </label>
        <div className="flex gap-2">
          <select
            id="event"
            name="event"
            defaultValue={selected?.id ?? ""}
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-brand-600"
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
            className="shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold hover:border-brand-300 hover:bg-brand-50"
          >
            Open
          </button>
        </div>
      </form>

      {selected && counts ? (
        <section
          aria-labelledby="checkin-heading"
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5"
        >
          <div className="bg-brand-700 px-5 py-4 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-300">Checking in for</p>
            <h2 id="checkin-heading" className="mt-0.5 text-xl font-bold leading-tight">
              {selected.title}
            </h2>
            <p className="mt-1 text-sm text-brand-100">
              {formatDate(selected.starts_at)} · {formatTimeRange(selected.starts_at, selected.ends_at)} (Cebu time)
              {env.CHECKIN_EVENT_DAY_ONLY && " · Check-in on event day only"}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            {/* key: switching events gives a fresh form with no old result showing */}
            <CheckInForm key={selected.id} eventId={selected.id} initialCounts={counts} />
          </div>
        </section>
      ) : (
        <p className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-600">
          Choose an event to start checking people in.
        </p>
      )}
    </div>
  );
}
