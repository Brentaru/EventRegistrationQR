import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedEvent } from "@/features/events/queries";
import { getAvailability } from "@/features/events/availability";
import { formatDate, formatTimeRange } from "@/shared/time";
import { RegisterForm } from "./RegisterForm";

// Note: registration reads events through the events slice's public queries. Reading another
// slice's queries is fine; what we avoid is reaching into its private components.

export async function RegisterPanel({ eventId }: { eventId: string }) {
  const event = await getPublishedEvent(eventId);
  if (!event) notFound();

  const availability = getAvailability(event);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">Register for</p>
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <p className="mt-1 text-sm text-gray-700">
        {formatDate(event.starts_at)} · {formatTimeRange(event.starts_at, event.ends_at)} (Cebu time)
      </p>
      <p className="text-sm text-gray-700">{event.venue}</p>

      <div className="mt-6">
        {availability.state === "open" ? (
          <RegisterForm eventId={event.id} />
        ) : (
          <div role="status" className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
            <p className="font-semibold">
              {availability.state === "full" ? "This event is full." : "This event has ended."}
            </p>
            <p className="mt-1 text-sm text-gray-600">Registration is closed.</p>
            <Link href="/" className="mt-3 inline-block text-sm font-medium text-blue-700 hover:underline">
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
      className="h-96 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
      aria-busy="true"
      aria-label="Loading registration form"
    />
  );
}
