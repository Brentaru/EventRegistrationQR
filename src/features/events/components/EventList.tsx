import Link from "next/link";
import { DateTile } from "@/shared/ui/DateTile";
import { ArrowRightIcon } from "@/shared/ui/icons";
import { ui } from "@/shared/ui/classes";
import { listPublishedEvents, type EventSummary } from "../queries";
import { getAvailability } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EventMeta } from "./EventMeta";
import { SpotsBar } from "./SpotsBar";

function EventCard({ event, now }: { event: EventSummary; now: Date }) {
  const availability = getAvailability(event, now);
  const ended = availability.state === "ended";

  return (
    <li>
      <Link
        href={`/events/${event.id}`}
        className={`group flex gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:p-5 ${ui.card} ${
          ended ? "opacity-80" : "hover:border-brand-200"
        }`}
      >
        <DateTile date={event.starts_at} muted={ended} />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3
              className={`text-lg font-semibold leading-snug ${ended ? "text-slate-600" : "text-ink group-hover:text-brand-700"}`}
            >
              {event.title}
            </h3>
            <AvailabilityBadge availability={availability} />
          </div>
          <EventMeta event={event} />
          {!ended && (
            <div className="mt-3 flex items-end gap-3">
              <div className="flex-1">
                <SpotsBar
                  event={event}
                  availability={availability}
                  extra={availability.state === "full" ? "Waitlist open" : null}
                />
              </div>
              <span className="hidden items-center gap-1 text-sm font-semibold text-brand-700 sm:inline-flex">
                View <ArrowRightIcon />
              </span>
            </div>
          )}
        </div>
      </Link>
    </li>
  );
}

/** Upcoming events first, then past events in their own section, clearly marked "Ended". */
export async function EventList() {
  const events = await listPublishedEvents();
  const now = new Date();

  const upcoming = events.filter((e) => getAvailability(e, now).state !== "ended");
  // Most recent past event first.
  const past = events.filter((e) => getAvailability(e, now).state === "ended").reverse();

  return (
    <div className="space-y-10">
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="mb-4 text-xl font-bold">
          Upcoming events
        </h2>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-600">
            No upcoming events right now. Check back soon.
          </p>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} now={now} />
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-heading">
          <h2 id="past-heading" className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-slate-500">
            Past events
          </h2>
          <ul className="space-y-3">
            {past.map((e) => (
              <EventCard key={e.id} event={e} now={now} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function EventListSkeleton() {
  return (
    <ul className="space-y-3" aria-busy="true" aria-label="Loading events">
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ))}
    </ul>
  );
}
