import Image from "next/image";
import Link from "next/link";
import { eventImageUrl } from "@/shared/event-image";
import { dateParts, formatTimeRange } from "@/shared/time";
import { DateBlock } from "@/shared/ui/DateBlock";
import { ui } from "@/shared/ui/classes";
import { listPublishedEvents, type EventSummary } from "../queries";
import { getAvailability, spotsLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";

/** One event card: the date tile on the left, title and details on the right. */
function EventCard({ event, now }: { event: EventSummary; now: Date }) {
  const availability = getAvailability(event, now);
  const ended = availability.state === "ended";
  const { month, day, weekday } = dateParts(event.starts_at);
  const imageUrl = eventImageUrl(event.image_path);

  return (
    <li>
      <Link
        href={`/events/${event.id}`}
        className={`group flex overflow-hidden transition-colors hover:border-ink/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 ${ui.card} ${
          ended ? "text-ink/55" : ""
        }`}
      >
        <div className="flex min-w-0 flex-1 gap-4 p-4 sm:p-5">
          <DateBlock date={event.starts_at} muted={ended} />
          <div className="min-w-0 flex-1">
            {/* Phones: badge above the title, so the title gets the full width. Wider: badge on the right. */}
            <div className="flex flex-col-reverse items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-3">
              <h3 className="text-lg font-bold leading-snug tracking-tight group-hover:text-brand-700 sm:text-xl">
                {event.title}
              </h3>
              <AvailabilityBadge availability={availability} />
            </div>
            <p className="mt-1 text-sm">
              <span className="sr-only">{`${weekday} ${month} ${day}, `}</span>
              {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-ink/50">(Cebu time)</span>
            </p>
            <p className="text-sm text-ink/65">{event.venue}</p>
            {!ended && (
              <p
                className={`mt-2.5 text-sm font-semibold ${
                  availability.state === "full" ? "text-red-700" : "text-emerald-700"
                }`}
              >
                {spotsLabel(event, availability)}
                {availability.state === "full" && <span className="font-normal text-ink/65"> · Waitlist open</span>}
              </p>
            )}
          </div>
        </div>
        {/* The cover photo fills the right 30% of the card, top to bottom. */}
        {imageUrl && (
          <div className="relative w-[30%] shrink-0 self-stretch overflow-hidden bg-canvas">
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(min-width: 768px) 230px, 30vw"
              className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${ended ? "grayscale" : ""}`}
            />
          </div>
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
    <div className="space-y-10">
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading" className="sr-only">
          Upcoming events
        </h2>
        {upcoming.length === 0 ? (
          <p className={`p-6 text-ink/70 ${ui.card}`}>No upcoming events right now. Check back soon.</p>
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
          <h2 id="past-heading" className="mb-3 text-sm font-bold text-ink/55">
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
        <li key={i} className="h-32 animate-pulse rounded-2xl border border-ink/10 bg-white" />
      ))}
    </ul>
  );
}
