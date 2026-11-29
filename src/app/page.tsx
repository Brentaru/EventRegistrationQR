import { Suspense } from "react";
import { EventList, EventListSkeleton } from "@/features/events/components/EventList";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <h1 className="mb-1 text-2xl font-bold">Upcoming events</h1>
      <p className="mb-6 text-gray-600">Free events in Cebu. Register to get your QR ticket.</p>
      {/* Spots left change with every registration, so events are read fresh on each request. */}
      <Suspense fallback={<EventListSkeleton />}>
        <EventList />
      </Suspense>
    </main>
  );
}
