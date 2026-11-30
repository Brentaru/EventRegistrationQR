import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedEvent } from "@/features/events/queries";
import { getAvailability } from "@/features/events/availability";
import { formatDate, formatTimeRange } from "@/shared/time";
import { RegisterForm } from "./RegisterForm";
import { ui } from "@/shared/ui/classes";

// Note: registration reads events through the events slice's public queries. Reading another
// slice's queries is fine; what we avoid is reaching into its private components.

export async function RegisterPanel({ eventId }: { eventId: string }) {
  const event = await getPublishedEvent(eventId);
  if (!event) notFound();

  const availability = getAvailability(event);

  return (
    <div>
      <p className="font-display text-lg font-semibold uppercase tracking-wider text-accent-700">
        {availability.state === "full" ? "Join the waitlist for" : "Register for"}
      </p>
      <h1 className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight">{event.title}</h1>
      <p className="mt-3 border-y border-ink/15 py-2.5 text-sm">
        {formatDate(event.starts_at)} · {formatTimeRange(event.starts_at, event.ends_at)}{" "}
        <span className="text-ink/55">(Cebu time)</span>
        <span className="block text-ink/70">{event.venue}</span>
      </p>

      <div className="mt-6">
        {availability.state === "full" && (
          <div role="status" className="mb-6 border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">This event is full, but you can join the waitlist.</p>
            <p className="mt-1">
              If a spot opens up, the first person in line gets it.
              {event.waitlisted > 0 &&
                ` ${event.waitlisted} ${event.waitlisted === 1 ? "person is" : "people are"} already waiting.`}
            </p>
          </div>
        )}
        {availability.state !== "ended" ? (
          <RegisterForm eventId={event.id} waitlist={availability.state === "full"} />
        ) : (
          <div role="status" className="border-y border-ink/15 py-5">
            <p className="font-semibold">This event has ended.</p>
            <p className="mt-1 text-sm text-ink/70">Registration is closed.</p>
            <Link href="/" className={`mt-3 inline-block text-sm ${ui.link}`}>
              See other events
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function RegisterPanelSkeleton() {
  return (
    <div
      className="h-96 animate-pulse bg-ink/[0.04]"
      aria-busy="true"
      aria-label="Loading registration form"
    />
  );
}
