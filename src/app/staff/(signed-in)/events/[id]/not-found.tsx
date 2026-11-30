import Link from "next/link";

export default function StaffEventNotFound() {
  return (
    <div className="py-6">
      <h1 className="font-display text-5xl font-bold uppercase leading-none">Event not found</h1>
      <Link href="/staff/events" className="mt-4 inline-block font-semibold text-brand-700 underline underline-offset-2">
        Back to all events
      </Link>
    </div>
  );
}
