import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedEvent } from "@/features/events/queries";
import { getAvailability } from "@/features/events/availability";
import { formatDate, formatTimeRange } from "@/shared/time";
import { RegisterForm } from "./RegisterForm";
import { ui } from "@/shared/ui/classes";
import { CalendarIcon, PinIcon } from "@/shared/ui/icons";

// Note: registration reads events through the events slice's public queries. Reading another
// slice's queries is fine; what we avoid is reaching into its private components.

export async function RegisterPanel({ eventId }: { eventId: string }) {
  const event = await getPublishedEvent(eventId);
  if (!event) notFound();

  const availability = getAvailability(event);

  return (
    <div className={`overflow-hidden ${ui.card}`}>
      <div className="bg-brand-700 px-5 py-5 text-white sm:px-7">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-300">
          {availability.state === "full" ? "Join the waitlist for" : "Register for"}
        </p>
        <h1 className="mt-1 text-2xl font-bold leading-tight">{event.title}</h1>
        <p className="mt-2 flex items-start gap-2 text-sm text-brand-100">
          <CalendarIcon className="mt-0.5 h-4 w-4" />
          {formatDate(event.starts_at)} · {formatTimeRange(event.starts_at, event.ends_at)} (Cebu time)
        </p>
        <p className="mt-1 flex items-start gap-2 text-sm text-brand-100">
          <PinIcon className="mt-0.5 h-4 w-4" />
          {event.venue}
        </p>
      </div>

      <div className="p-5 sm:p-7">
        {availability.state === "full" && (
          <div role="status" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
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
          <div role="status" className="rounded-xl border border-slate-200 bg-canvas p-5 text-center">
            <p className="font-semibold">This event has ended.</p>
            <p className="mt-1 text-sm text-slate-600">Registration is closed.</p>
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
      className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white"
      aria-busy="true"
      aria-label="Loading registration form"
    />
  );
}
