import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { EditEventEditor } from "@/features/event-management/components/EventEditors";

export const metadata: Metadata = { title: "Edit event" };

export default function EditEventPage({ params }: PageProps<"/staff/events/[id]/edit">) {
  return (
    <div className="max-w-xl">
      <Link href="/staff/events" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
        ← All events
      </Link>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />}>
        {params.then(({ id }) => <EditEventEditor id={id} />)}
      </Suspense>
    </div>
  );
}
