import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AttendeeList } from "@/features/attendees/components/AttendeeList";

export const metadata: Metadata = { title: "Attendee list" };

export default function AttendeeListPage({ params, searchParams }: PageProps<"/staff/events/[id]">) {
  return (
    <>
      <Link href="/staff/events" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
        ← All events
      </Link>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-ink/5" aria-busy="true" />}>
        {Promise.all([params, searchParams]).then(([{ id }, query]) => (
          <AttendeeList
            eventId={id}
            q={typeof query.q === "string" ? query.q : ""}
            saved={query.saved === "created" || query.saved === "updated" ? query.saved : undefined}
            cancelled={typeof query.cancelled === "string" ? query.cancelled : undefined}
            promoted={typeof query.promoted === "string" ? query.promoted : undefined}
            undone={typeof query.undone === "string" ? query.undone : undefined}
            imageFailed={query.image === "failed"}
          />
        ))}
      </Suspense>
    </>
  );
}
