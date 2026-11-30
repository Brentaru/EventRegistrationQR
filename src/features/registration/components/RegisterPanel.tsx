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
    <div className={`p-5 sm:p-7 ${ui.card}`}>
      <p className="text-sm font-bold text-accent-700">
        {availability.state === "full" ? "Join the waitlist for" : "Register for"}
      </p>
      <h1 className="text-2xl font-extrabold leading-tight tracking-tight">{event.title}</h1>
      <p className="mt-2 text-sm">
        {formatDate(event.starts_at)} · {formatTimeRange(event.starts_at, event.ends_at)}{" "}
        <span className="text-ink/55">(Cebu time)</span>
        <span className="block text-ink/70">{event.venue}</span>
      </p>

      <div className="mt-6">
        {availability.state === "full" && (
          <div role="status" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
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
          <div role="status" className="rounded-xl bg-canvas p-5">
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
      className="h-96 animate-pulse rounded-2xl border border-ink/10 bg-white"
      aria-busy="true"
      aria-label="Loading registration form"
    />
  );
}
