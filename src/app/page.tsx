import { Suspense } from "react";
import { EventList, EventListSkeleton } from "@/features/events/components/EventList";
import { ui } from "@/shared/ui/classes";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4">
      <div className="pb-8 pt-10 sm:pt-14">
        <h1 className={ui.pageTitle}>
          Upcoming events
          <span className="block text-accent-700">in Cebu</span>
        </h1>
        <p className="mt-4 max-w-md text-ink/70">
          Register in a minute, get a QR ticket, and show it at the door. Free to join.
        </p>
      </div>
      {/* Spots left change with every registration, so events are read fresh on each request. */}
      <Suspense fallback={<EventListSkeleton />}>
        <EventList />
      </Suspense>
    </main>
  );
}
