import Link from "next/link";

// One message for every failure (unknown code, wrong key, wrong email or mobile), so a
// wrong guess reveals nothing: not even whether the ticket code exists.
export function TicketNotFound() {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
      <p className="text-lg font-bold text-red-800">Ticket not found</p>
      <p className="mt-1 text-sm text-red-800">Check your ticket code and email or mobile number, then try again.</p>
      <Link href="/tickets/lookup" className="mt-3 inline-block text-sm font-semibold text-red-900 underline">
        Find my ticket
      </Link>
    </div>
  );
}
