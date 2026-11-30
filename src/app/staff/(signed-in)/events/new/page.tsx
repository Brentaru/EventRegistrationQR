import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { NewEventEditor } from "@/features/event-management/components/EventEditors";

export const metadata: Metadata = { title: "New event" };

export default function NewEventPage() {
  return (
    <div className="max-w-xl">
      <Link href="/staff/events" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
        ← All events
      </Link>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />}>
        <NewEventEditor />
      </Suspense>
    </div>
  );
}
