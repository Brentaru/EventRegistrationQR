import { formatDate, formatTimeRange } from "@/shared/time";
import { CalendarIcon, ClockIcon, PinIcon } from "@/shared/ui/icons";
import type { EventSummary } from "../queries";

// Date, time (Cebu) and venue. Used on both the event card and the details page.
// The words "Date", "Time" and "Venue" stay for screen readers; sighted users get the icons.
export function EventMeta({ event }: { event: EventSummary }) {
  return (
    <dl className="space-y-1.5 text-sm text-slate-700">
      <div className="flex items-start gap-2">
        <dt className="pt-0.5 text-brand-500">
          <CalendarIcon />
          <span className="sr-only">Date</span>
        </dt>
        <dd>{formatDate(event.starts_at)}</dd>
      </div>
      <div className="flex items-start gap-2">
        <dt className="pt-0.5 text-brand-500">
          <ClockIcon />
          <span className="sr-only">Time</span>
        </dt>
        <dd>
          {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-slate-500">(Cebu time)</span>
        </dd>
      </div>
      <div className="flex items-start gap-2">
        <dt className="pt-0.5 text-brand-500">
          <PinIcon />
          <span className="sr-only">Venue</span>
        </dt>
        <dd>{event.venue}</dd>
      </div>
    </dl>
  );
}
