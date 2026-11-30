import { Suspense } from "react";
import type { Metadata } from "next";
import { StaffEventList } from "@/features/attendees/components/StaffEventList";

export const metadata: Metadata = { title: "Events" };

export default function StaffEventsPage() {
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />}>
      <StaffEventList />
    </Suspense>
  );
}
