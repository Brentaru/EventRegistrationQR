import Link from "next/link";

export default function StaffEventNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
      <p className="font-display text-4xl font-bold text-accent-500" aria-hidden="true">?</p>
      <h1 className="mb-4 mt-1 text-2xl font-bold">Event not found</h1>
      <Link href="/staff/events" className="font-semibold text-brand-700 hover:underline">
        Back to all events
      </Link>
    </div>
  );
}
