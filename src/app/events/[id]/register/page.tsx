import { Suspense } from "react";
import Link from "next/link";
import { RegisterPanel, RegisterPanelSkeleton } from "@/features/registration/components/RegisterPanel";
import { ui } from "@/shared/ui/classes";

export default function RegisterPage({ params }: PageProps<"/events/[id]/register">) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <Suspense fallback={<RegisterPanelSkeleton />}>
        {params.then(({ id }) => (
          <>
            <Link href={`/events/${id}`} className={ui.backLink}>
              ← Event details
            </Link>
            <RegisterPanel eventId={id} />
          </>
        ))}
      </Suspense>
    </main>
  );
}
