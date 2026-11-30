import Link from "next/link";
import { listPublishedEvents, type EventSummary } from "../queries";
import { getAvailability, spotsLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EventMeta } from "./EventMeta";

function EventCard({ event, now }: { event: EventSummary; now: Date }) {
  const availability = getAvailability(event, now);
  const ended = availability.state === "ended";

  return (
    <li>
      <Link
        href={`/events/${event.id}`}
        className={`block rounded-xl border p-4 shadow-sm transition hover:border-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          ended ? "border-gray-200 bg-gray-50" : "border-gray-200 bg-white"
        }`}
      >
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className={`text-lg font-semibold ${ended ? "text-gray-600" : ""}`}>{event.title}</h3>
          <AvailabilityBadge availability={availability} />
        </div>
        <EventMeta event={event} />
        {!ended && (
          <p
            className={`mt-3 text-sm font-semibold ${
              availability.state === "full" ? "text-red-700" : "text-emerald-700"
            }`}
          >
            {spotsLabel(event, availability)}
            {availability.state === "full" && <span className="font-normal text-gray-600"> · Waitlist open</span>}
          </p>
        )}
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
    <div className="space-y-8">
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="sr-only">
          Upcoming events
        </h2>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-gray-600">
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
          <h2 id="past-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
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
        <li key={i} className="h-36 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
      ))}
    </ul>
  );
}
