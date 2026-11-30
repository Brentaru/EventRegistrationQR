import Link from "next/link";
import { dateParts, formatTimeRange } from "@/shared/time";
import { listPublishedEvents, type EventSummary } from "../queries";
import { getAvailability, spotsLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";

/** One listing row: a big date on the left, title and details on the right. */
function EventRow({ event, now }: { event: EventSummary; now: Date }) {
  const availability = getAvailability(event, now);
  const ended = availability.state === "ended";
  const { month, day, weekday } = dateParts(event.starts_at);

  return (
    <li className="border-b border-ink/15">
      <Link
        href={`/events/${event.id}`}
        className={`group grid grid-cols-[4rem_1fr] gap-4 py-5 transition-colors hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 sm:grid-cols-[5.5rem_1fr] sm:gap-6 ${
          ended ? "text-ink/50" : ""
        }`}
      >
        <p className="font-display leading-none" aria-hidden="true">
          <span className="block text-5xl font-bold sm:text-6xl">{day}</span>
          <span className={`block text-lg font-semibold uppercase tracking-wider ${ended ? "" : "text-accent-700"}`}>
            {month}
          </span>
          <span className="block text-base font-medium uppercase tracking-wider text-ink/50">{weekday}</span>
        </p>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-tight sm:text-3xl">
              <span className="decoration-accent-500 decoration-2 underline-offset-4 group-hover:underline">
                {event.title}
              </span>
            </h3>
            <AvailabilityBadge availability={availability} />
          </div>
          <p className="mt-2 text-sm sm:text-base">
            <span className="sr-only">{`${weekday} ${month} ${day}, `}</span>
            {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-ink/55">(Cebu time)</span>
          </p>
          <p className="text-sm text-ink/70 sm:text-base">{event.venue}</p>
          {!ended && (
            <p
              className={`mt-2 text-sm font-semibold ${
                availability.state === "full" ? "text-red-700" : "text-emerald-800"
              }`}
            >
              {spotsLabel(event, availability)}
              {availability.state === "full" && <span className="font-normal text-ink/70"> · Waitlist open</span>}
            </p>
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
    <div className="space-y-12">
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="sr-only">
          Upcoming events
        </h2>
        {upcoming.length === 0 ? (
          <p className="border-y border-ink/15 py-8 text-ink/70">No upcoming events right now. Check back soon.</p>
        ) : (
          <ul className="border-t-2 border-ink">
            {upcoming.map((e) => (
              <EventRow key={e.id} event={e} now={now} />
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-heading">
          <h2
            id="past-heading"
            className="border-b-2 border-ink pb-1 font-display text-xl font-bold uppercase tracking-wider text-ink/60"
          >
            Past events
          </h2>
          <ul>
            {past.map((e) => (
              <EventRow key={e.id} event={e} now={now} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function EventListSkeleton() {
  return (
    <ul className="border-t-2 border-ink" aria-busy="true" aria-label="Loading events">
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-36 animate-pulse border-b border-ink/15 bg-ink/[0.03]" />
      ))}
    </ul>
  );
}
