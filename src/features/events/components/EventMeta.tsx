import { formatDate, formatTimeRange } from "@/shared/time";
import type { EventSummary } from "../queries";

// Date, time (Cebu) and venue. Used on both the event card and the details page.
export function EventMeta({ event }: { event: EventSummary }) {
  return (
    <dl className="space-y-1 text-sm text-gray-700">
      <div className="flex gap-2">
        <dt className="w-12 shrink-0 font-medium text-gray-500">Date</dt>
        <dd>{formatDate(event.starts_at)}</dd>
      </div>
      <div className="flex gap-2">
        <dt className="w-12 shrink-0 font-medium text-gray-500">Time</dt>
        <dd>
          {formatTimeRange(event.starts_at, event.ends_at)}{" "}
          <span className="text-gray-500">(Cebu time)</span>
        </dd>
      </div>
      <div className="flex gap-2">
        <dt className="w-12 shrink-0 font-medium text-gray-500">Venue</dt>
        <dd>{event.venue}</dd>
      </div>
    </dl>
  );
}
