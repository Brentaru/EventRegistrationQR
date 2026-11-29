import { Suspense } from "react";
import Link from "next/link";
import { RegisterPanel, RegisterPanelSkeleton } from "@/features/registration/components/RegisterPanel";

export default function RegisterPage({ params }: PageProps<"/events/[id]/register">) {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6">
      <Suspense fallback={<RegisterPanelSkeleton />}>
        {params.then(({ id }) => (
          <>
            <Link
              href={`/events/${id}`}
              className="mb-4 inline-block text-sm font-medium text-blue-700 hover:underline"
            >
              ← Event details
            </Link>
            <RegisterPanel eventId={id} />
          </>
        ))}
      </Suspense>
    </main>
  );
}
