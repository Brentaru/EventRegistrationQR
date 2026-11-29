import Link from "next/link";

export default function EventNotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 text-center">
      <h1 className="mb-2 text-2xl font-bold">Event not found</h1>
      <p className="mb-6 text-gray-600">This event doesn&apos;t exist or isn&apos;t open to the public.</p>
      <Link href="/" className="font-medium text-blue-700 hover:underline">
        ← Back to all events
      </Link>
    </main>
  );
}
