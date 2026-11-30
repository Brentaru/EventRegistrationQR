import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckInScreen } from "@/features/check-in/components/CheckInScreen";
import { ui } from "@/shared/ui/classes";

export const metadata: Metadata = { title: "Check-in" };

export default function CheckInPage({ searchParams }: PageProps<"/staff/check-in">) {
  return (
    <>
      <h1 className={`mb-4 ${ui.pageTitle}`}>Check-in</h1>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-ink/5" aria-busy="true" />}>
        {searchParams.then((q) => (
          <CheckInScreen eventId={typeof q.event === "string" ? q.event : undefined} />
        ))}
      </Suspense>
    </>
  );
}
