import { Suspense } from "react";
import type { Metadata } from "next";
import { TicketSkeleton, TicketView } from "@/features/tickets/components/TicketView";

export const metadata: Metadata = {
  title: "Your ticket",
  // Private links: keep ticket pages out of search engines.
  robots: { index: false, follow: false },
};

export default function TicketPage({ params, searchParams }: PageProps<"/tickets/[code]">) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <Suspense fallback={<TicketSkeleton />}>
        {Promise.all([params, searchParams]).then(([{ code }, query]) => (
          <TicketView code={code} linkKey={typeof query.k === "string" ? query.k : undefined} />
        ))}
      </Suspense>
    </main>
  );
}
