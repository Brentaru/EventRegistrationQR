import { requireStaff } from "@/features/staff-auth/session";
import { env } from "@/shared/env";
import { formatDate, formatTimeRange } from "@/shared/time";
import { getCheckInCounts, listCheckInEvents } from "../queries";
import { CheckInForm } from "./CheckInForm";
import { EventPicker } from "./EventPicker";
import { ui } from "@/shared/ui/classes";

export async function CheckInScreen({ eventId }: { eventId: string | undefined }) {
  await requireStaff(); // the real access check for this page
  const events = await listCheckInEvents();
  const selected = events.find((e) => e.id === eventId);
  const counts = selected ? await getCheckInCounts(selected.id) : null;

  return (
    <div className="space-y-4">
      <EventPicker events={events} selectedId={selected?.id} />

      {selected && counts ? (
        <section aria-labelledby="checkin-heading" className={`p-5 ${ui.card}`}>
          <h2 id="checkin-heading" className="text-xl font-bold tracking-tight">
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
        <p className={`p-6 text-ink/70 ${ui.card}`}>Choose an event to start checking people in.</p>
      )}
    </div>
  );
}
