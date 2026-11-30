import Link from "next/link";
import { notFound } from "next/navigation";
import { dateParts } from "@/shared/time";
import { ui } from "@/shared/ui/classes";
import { getPublishedEvent } from "../queries";
import { getAvailability, spotsLabel, waitlistLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EventMeta } from "./EventMeta";

export async function EventDetails({ id }: { id: string }) {
  const event = await getPublishedEvent(id);
  if (!event) notFound();

  const availability = getAvailability(event);
  const waiting = waitlistLabel(event);
  const ended = availability.state === "ended";
  const { month, day, weekday } = dateParts(event.starts_at);

  return (
    <article>
      <header className="grid grid-cols-[auto_1fr] items-end gap-5 border-b-2 border-ink pb-5">
        <p className="font-display leading-none" aria-hidden="true">
          <span className="block text-7xl font-bold sm:text-8xl">{day}</span>
          <span className={`block text-xl font-semibold uppercase tracking-wider ${ended ? "text-ink/50" : "text-accent-700"}`}>
            {month} · {weekday}
          </span>
        </p>
        <div className="min-w-0 pb-1">
          <AvailabilityBadge availability={availability} />
          <h1 className="mt-2 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight sm:text-5xl">
            {event.title}
          </h1>
        </div>
      </header>

      <div className="mt-6">
        <EventMeta
          event={event}
          extra={
            !ended && (
              <div className="grid grid-cols-[5.5rem_1fr] gap-3 border-t border-ink/15 py-2.5">
                <dt className="font-display text-base font-semibold uppercase tracking-wider text-ink/55">Spots</dt>
                <dd className={`font-semibold ${availability.state === "full" ? "text-red-700" : "text-emerald-800"}`}>
                  {spotsLabel(event, availability)}
                  {availability.state === "full" && waiting && (
                    <span className="font-normal text-ink/70"> · {waiting}</span>
                  )}
                </dd>
              </div>
            )
          }
        />
      </div>

      {event.description && (
        <p className="mt-6 max-w-prose whitespace-pre-line text-lg leading-relaxed text-ink/85">{event.description}</p>
      )}

      <div className="mt-8 max-w-md">
        {availability.state === "open" && (
          <Link href={`/events/${event.id}/register`} className={`w-full ${ui.btnPrimary}`}>
            Register
          </Link>
        )}
        {availability.state === "full" && (
          <>
            {/* Register stays visible but disabled (Level 1); the waitlist is the way in (Level 2). */}
            <button type="button" disabled aria-describedby="waitlist-note" className={ui.btnDisabled}>
              Register · Full
            </button>
            <Link
              href={`/events/${event.id}/register`}
              aria-describedby="waitlist-note"
              className={`mt-3 w-full ${ui.btnSecondary}`}
            >
              Join the waitlist
            </Link>
            <p id="waitlist-note" className="mt-2 text-sm text-ink/70">
              All spots are taken. If one opens up, the first person on the waitlist gets it.
            </p>
          </>
        )}
        {ended && (
          <>
            {/* A real disabled button: it can't be clicked or tabbed to. The server still re-checks on save. */}
            <button type="button" disabled aria-describedby="register-closed-reason" className={ui.btnDisabled}>
              Registration closed
            </button>
            <p id="register-closed-reason" className="mt-2 text-sm text-ink/70">
              This event has ended. Registration is closed.
            </p>
          </>
        )}
      </div>
    </article>
  );
}

export function EventDetailsSkeleton() {
  return <div className="h-96 animate-pulse bg-ink/[0.04]" aria-busy="true" aria-label="Loading event" />;
}
