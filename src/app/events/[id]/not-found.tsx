import Link from "next/link";
import { ui } from "@/shared/ui/classes";

export default function EventNotFound() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-14 text-center">
      <h1 className={ui.pageTitle}>Event not found</h1>
      <p className="mb-6 mt-3 text-ink/70">This event doesn&apos;t exist or isn&apos;t open to the public.</p>
      <Link href="/" className={ui.link}>
        ← Back to all events
      </Link>
    </main>
  );
}
