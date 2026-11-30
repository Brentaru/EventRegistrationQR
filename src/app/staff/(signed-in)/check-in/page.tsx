import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckInScreen } from "@/features/check-in/components/CheckInScreen";

export const metadata: Metadata = { title: "Check-in" };

export default function CheckInPage({ searchParams }: PageProps<"/staff/check-in">) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Check-in</h1>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />}>
        {searchParams.then((q) => (
          <CheckInScreen eventId={typeof q.event === "string" ? q.event : undefined} />
        ))}
      </Suspense>
    </>
  );
}
