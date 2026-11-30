import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedEvent } from "../queries";
import { getAvailability, spotsLabel, waitlistLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EventMeta } from "./EventMeta";


export async function EventDetails({ id }: { id: string }) {
  const event = await getPublishedEvent(id);
  if (!event) notFound();

  const availability = getAvailability(event);
  const waiting = waitlistLabel(event);

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">{event.title}</h1>
        <AvailabilityBadge availability={availability} />
      </div>

      <EventMeta event={event} />

      {availability.state !== "ended" && (
        <p
          className={`mt-4 text-base font-semibold ${
            availability.state === "full" ? "text-red-700" : "text-emerald-700"
          }`}
        >
          {spotsLabel(event, availability)}
          {availability.state === "full" && waiting && (
            <span className="font-normal text-gray-600"> · {waiting}</span>
          )}
        </p>
      )}

      {event.description && (
        <p className="mt-4 whitespace-pre-line leading-relaxed text-gray-800">{event.description}</p>
      )}

      <div className="mt-6">
        {availability.state === "open" && (
          <Link
            href={`/events/${event.id}/register`}
            className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-base font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Register
          </Link>
        )}
        {availability.state === "full" && (
          <>
            {/* Register stays visible but disabled (Level 1); the waitlist is the way in (Level 2). */}
            <button
              type="button"
              disabled
              aria-describedby="waitlist-note"
              className="block w-full cursor-not-allowed rounded-lg bg-gray-200 px-4 py-3 text-center text-base font-semibold text-gray-500"
            >
              Register · Full
            </button>
            <Link
              href={`/events/${event.id}/register`}
              aria-describedby="waitlist-note"
              className="mt-3 block w-full rounded-lg border-2 border-blue-600 bg-white px-4 py-3 text-center text-base font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Join the waitlist
            </Link>
            <p id="waitlist-note" className="mt-2 text-center text-sm text-gray-600">
              All spots are taken. If one opens up, the first person on the waitlist gets it.
            </p>
          </>
        )}
        {availability.state === "ended" && (
          <>
            {/* A real disabled button: it can't be clicked or tabbed to. The server still re-checks capacity on save. */}
            <button
              type="button"
              disabled
              aria-describedby="register-closed-reason"
              className="block w-full cursor-not-allowed rounded-lg bg-gray-200 px-4 py-3 text-center text-base font-semibold text-gray-500"
            >
              Registration closed
            </button>
            <p id="register-closed-reason" className="mt-2 text-center text-sm text-gray-600">
              This event has ended. Registration is closed.
            </p>
          </>
        )}
      </div>
    </article>
  );
}

export function EventDetailsSkeleton() {
  return (
    <div
      className="h-80 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
      aria-busy="true"
      aria-label="Loading event"
    />
  );
}
