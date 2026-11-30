import { requireStaff } from "@/features/staff-auth/session";
import { env } from "@/shared/env";
import { formatDate, formatTimeRange } from "@/shared/time";
import { getCheckInCounts, listCheckInEvents } from "../queries";
import { CheckInForm } from "./CheckInForm";
import { ui } from "@/shared/ui/classes";

export async function CheckInScreen({ eventId }: { eventId: string | undefined }) {
  await requireStaff(); // the real access check for this page
  const events = await listCheckInEvents();
  const selected = events.find((e) => e.id === eventId);
  const counts = selected ? await getCheckInCounts(selected.id) : null;

  return (
    <div className="space-y-8">
      {/* A plain GET form: picking an event puts ?event=… in the URL, so a refresh keeps it. */}
      <form method="get">
        <label htmlFor="event" className="mb-1 block text-sm font-semibold text-ink">
          Event
        </label>
        <div className="flex gap-2">
          <select
            id="event"
            name="event"
            defaultValue={selected?.id ?? ""}
            className="min-w-0 flex-1 rounded-sm border border-ink/30 bg-white px-3 py-2.5 text-base focus:outline-2 focus:outline-accent-500"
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
          <button type="submit" className={ui.btnSmall}>
            Open
          </button>
        </div>
      </form>

      {selected && counts ? (
        <section aria-labelledby="checkin-heading" className="border-t-2 border-ink pt-4">
          <h2 id="checkin-heading" className="font-display text-3xl font-bold uppercase leading-none">
            {selected.title}
          </h2>
          <p className="mt-1.5 text-sm text-ink/70">
            {formatDate(selected.starts_at)} · {formatTimeRange(selected.starts_at, selected.ends_at)} (Cebu time)
            {env.CHECKIN_EVENT_DAY_ONLY && " · Check-in on event day only"}
          </p>
          <div className="mt-5">
            {/* key: switching events gives a fresh form with no old result showing */}
            <CheckInForm key={selected.id} eventId={selected.id} initialCounts={counts} />
          </div>
        </section>
      ) : (
        <p className="border-t-2 border-ink pt-4 text-ink/70">Choose an event to start checking people in.</p>
      )}
    </div>
  );
}
