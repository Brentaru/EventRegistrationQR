import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedEvent } from "../queries";
import { getAvailability, spotsLabel } from "../availability";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EventMeta } from "./EventMeta";

const REASONS = {
  full: "This event is full. All spots have been taken.",
  ended: "This event has ended. Registration is closed.",
} as const;

export async function EventDetails({ id }: { id: string }) {
  const event = await getPublishedEvent(id);
  if (!event) notFound();

  const availability = getAvailability(event);
  const canRegister = availability.state === "open";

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
        </p>
      )}

      {event.description && (
        <p className="mt-4 whitespace-pre-line leading-relaxed text-gray-800">{event.description}</p>
      )}

      <div className="mt-6">
        {canRegister ? (
          <Link
            href={`/events/${event.id}/register`}
            className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-center text-base font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Register
          </Link>
        ) : (
          <>
            {/* A real disabled button: it can't be clicked or tabbed to. The server still re-checks capacity on save. */}
            <button
              type="button"
              disabled
              aria-describedby="register-closed-reason"
              className="block w-full cursor-not-allowed rounded-lg bg-gray-200 px-4 py-3 text-center text-base font-semibold text-gray-500"
            >
              {availability.state === "full" ? "Full" : "Registration closed"}
            </button>
            <p id="register-closed-reason" className="mt-2 text-center text-sm text-gray-600">
              {REASONS[availability.state]}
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
