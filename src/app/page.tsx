import { Suspense } from "react";
import { listPublishedEvents } from "@/features/events/queries";
import { formatDate, formatTimeRange } from "@/shared/time";

// Temporary skeleton page: proves the app can read events from Supabase.
// Slice 01 (event list and details) replaces this with the real design.

async function EventList() {
  const events = await listPublishedEvents();
  return (
    <ul className="space-y-3">
      {events.map((e) => (
        <li key={e.id} className="rounded-lg border border-gray-200 p-4">
          <p className="font-semibold">{e.title}</p>
          <p className="text-sm text-gray-600">
            {formatDate(e.starts_at)} · {formatTimeRange(e.starts_at, e.ends_at)}
          </p>
          <p className="text-sm text-gray-600">{e.venue}</p>
          <p className="text-sm">
            {e.capacity - e.taken} of {e.capacity} spots left
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Upcoming events</h1>
      {/* Event data changes on every registration, so it is read per request, not cached. */}
      <Suspense fallback={<p className="text-gray-600">Loading events…</p>}>
        <EventList />
      </Suspense>
    </main>
  );
}
