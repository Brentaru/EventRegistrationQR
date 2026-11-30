import type { Availability } from "../availability";
import type { EventSummary } from "../queries";
import { spotsLabel } from "../availability";

/** "12 of 30 spots left" with a thin bar showing how full the event is. */
export function SpotsBar({ event, availability, extra }: {
  event: EventSummary;
  availability: Availability;
  extra?: string | null;
}) {
  const full = availability.state === "full";
  const pct = event.capacity > 0 ? Math.min(100, Math.round((event.taken / event.capacity) * 100)) : 0;
  return (
    <div>
      <p className={`text-sm font-semibold ${full ? "text-red-700" : "text-emerald-700"}`}>
        {spotsLabel(event, availability)}
        {extra && <span className="font-normal text-slate-600"> · {extra}</span>}
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        <div
          className={`h-full rounded-full ${full ? "bg-red-500" : pct >= 80 ? "bg-accent-500" : "bg-brand-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
