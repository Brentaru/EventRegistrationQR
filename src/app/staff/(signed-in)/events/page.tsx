import { Suspense } from "react";
import type { Metadata } from "next";
import { StaffEventList } from "@/features/attendees/components/StaffEventList";

export const metadata: Metadata = { title: "Attendee lists" };

export default function StaffEventsPage() {
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Attendee lists</h1>
      <p className="mb-5 text-gray-600">Pick an event to see who registered.</p>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-gray-100" aria-busy="true" />}>
        <StaffEventList />
      </Suspense>
    </>
  );
}
