import Link from "next/link";
import { notFound } from "next/navigation";
import { DateTile } from "@/shared/ui/DateTile";
import { ArrowRightIcon } from "@/shared/ui/icons";
import { ui } from "@/shared/ui/classes";
import { getPublishedEvent } from "../queries";
import { getAvailability, waitlistLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EventMeta } from "./EventMeta";
import { SpotsBar } from "./SpotsBar";

export async function EventDetails({ id }: { id: string }) {
  const event = await getPublishedEvent(id);
  if (!event) notFound();

  const availability = getAvailability(event);
  const waiting = waitlistLabel(event);
  const ended = availability.state === "ended";

  return (
    <article className={`overflow-hidden ${ui.card}`}>
      <div className="h-1.5 bg-gradient-to-r from-brand-600 via-brand-500 to-accent-500" aria-hidden="true" />
      <div className="p-5 sm:p-7">
        <div className="flex gap-4">
          <DateTile date={event.starts_at} muted={ended} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{event.title}</h1>
              <AvailabilityBadge availability={availability} />
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-canvas p-4">
          <EventMeta event={event} />
          {!ended && (
            <div className="mt-4 border-t border-slate-200 pt-3">
              <SpotsBar event={event} availability={availability} extra={availability.state === "full" ? waiting : null} />
            </div>
          )}
        </div>

        {event.description && (
          <section className="mt-6" aria-labelledby="about-heading">
            <h2 id="about-heading" className="text-sm font-bold uppercase tracking-[0.12em] text-slate-500">
              About this event
            </h2>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-800">{event.description}</p>
          </section>
        )}

        <div className="mt-7">
          {availability.state === "open" && (
            <Link href={`/events/${event.id}/register`} className={`w-full ${ui.btnPrimary}`}>
              Register <ArrowRightIcon />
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
              <p id="waitlist-note" className="mt-2 text-center text-sm text-slate-600">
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
              <p id="register-closed-reason" className="mt-2 text-center text-sm text-slate-600">
                This event has ended. Registration is closed.
              </p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function EventDetailsSkeleton() {
  return (
    <div
      className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white"
      aria-busy="true"
      aria-label="Loading event"
    />
  );
}
