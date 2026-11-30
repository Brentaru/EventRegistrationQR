import { formatDate, formatTimeRange } from "@/shared/time";
import type { EventSummary } from "../queries";

// Date, time (Cebu) and venue as a small facts table, one ruled row each, like the details
// block on a printed event poster. Used on the event details page.
export function EventMeta({ event, extra }: { event: EventSummary; extra?: React.ReactNode }) {
  const row = "grid grid-cols-[5.5rem_1fr] gap-3 border-t border-ink/15 py-2.5";
  const label = "font-display text-base font-semibold uppercase tracking-wider text-ink/55";
  return (
    <dl className="border-b border-ink/15 text-base">
      <div className={row}>
        <dt className={label}>Date</dt>
        <dd>{formatDate(event.starts_at)}</dd>
      </div>
      <div className={row}>
        <dt className={label}>Time</dt>
        <dd>
          {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-ink/55">(Cebu time)</span>
        </dd>
      </div>
      <div className={row}>
        <dt className={label}>Venue</dt>
        <dd>{event.venue}</dd>
      </div>
      {extra}
    </dl>
  );
}
