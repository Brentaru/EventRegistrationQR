import Link from "next/link";
import { ui } from "@/shared/ui/classes";

export default function EventNotFound() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <div className={`p-8 text-center ${ui.card}`}>
        <p className="font-display text-5xl font-bold text-accent-500" aria-hidden="true">?</p>
        <h1 className="mb-2 mt-2 text-2xl font-bold">Event not found</h1>
        <p className="mb-6 text-slate-600">This event doesn&apos;t exist or isn&apos;t open to the public.</p>
        <Link href="/" className={ui.btnSecondary}>
          Back to all events
        </Link>
      </div>
    </main>
  );
}
