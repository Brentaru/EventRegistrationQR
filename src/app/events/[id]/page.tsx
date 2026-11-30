import { Suspense } from "react";
import Link from "next/link";
import { EventDetails, EventDetailsSkeleton } from "@/features/events/components/EventDetails";
import { ArrowLeftIcon } from "@/shared/ui/icons";
import { ui } from "@/shared/ui/classes";

// Next.js 16 with Cache Components: the [id] from the URL is only known at request time, so
// the page doesn't await it here. It passes the promise into a <Suspense> boundary instead,
// which lets the static parts (back link, layout) show instantly.
export default function EventPage({ params }: PageProps<"/events/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <Link href="/" className={ui.backLink}>
        <ArrowLeftIcon /> All events
      </Link>
      <Suspense fallback={<EventDetailsSkeleton />}>
        {params.then(({ id }) => (
          <EventDetails id={id} />
        ))}
      </Suspense>
    </main>
  );
}
