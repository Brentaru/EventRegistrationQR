import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eventImageUrl } from "@/shared/event-image";
import { DateBlock } from "@/shared/ui/DateBlock";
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
  const imageUrl = eventImageUrl(event.image_path);

  return (
    <article className={`overflow-hidden ${ui.card}`}>
      {imageUrl && (
        <div className="relative aspect-[16/9] w-full bg-canvas">
          <Image
            src={imageUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 736px, 100vw"
            className={`object-cover ${ended ? "grayscale" : ""}`}
          />
        </div>
      )}
      <div className="p-5 sm:p-7">
        <header className="flex gap-4">
          <DateBlock date={event.starts_at} muted={ended} size="lg" />
          <div className="min-w-0 pt-1">
            <AvailabilityBadge availability={availability} />
            <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{event.title}</h1>
          </div>
        </header>

        <div className="mt-6">
          <EventMeta
            event={event}
            extra={
              !ended && (
                <div className="grid grid-cols-[5.5rem_1fr] gap-3 border-t border-ink/10 py-2.5">
                  <dt className={ui.fieldLabel}>Spots</dt>
                  <dd className={`font-semibold ${availability.state === "full" ? "text-red-700" : "text-emerald-700"}`}>
                    {spotsLabel(event, availability)}
                    {availability.state === "full" && waiting && (
                      <span className="font-normal text-ink/65"> · {waiting}</span>
                    )}
                  </dd>
                </div>
              )
            }
          />
        </div>

        {event.description && (
          <p className="mt-6 max-w-prose whitespace-pre-line leading-relaxed text-ink/80">{event.description}</p>
        )}

        <div className="mt-7">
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
              <p id="waitlist-note" className="mt-2 text-center text-sm text-ink/65">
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
              <p id="register-closed-reason" className="mt-2 text-center text-sm text-ink/65">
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
    <div className="h-96 animate-pulse rounded-2xl border border-ink/10 bg-white" aria-busy="true" aria-label="Loading event" />
  );
}
