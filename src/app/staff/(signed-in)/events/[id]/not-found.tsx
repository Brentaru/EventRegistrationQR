import Link from "next/link";

export default function StaffEventNotFound() {
  return (
    <div className="py-10 text-center">
      <h1 className="mb-2 text-2xl font-bold">Event not found</h1>
      <Link href="/staff/events" className="font-medium text-blue-700 hover:underline">
        ← Back to all events
      </Link>
    </div>
  );
}
