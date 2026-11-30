import Link from "next/link";
import { ui } from "@/shared/ui/classes";

// One message for every failure (unknown code, wrong key, wrong email or mobile), so a
// wrong guess reveals nothing: not even whether the ticket code exists.
export function TicketNotFound() {
  return (
    <div role="alert" className="border-y-2 border-ink py-8">
      <p className="font-display text-4xl font-bold uppercase leading-none">Ticket not found</p>
      <p className="mt-3 text-ink/70">Check your ticket code and email or mobile number, then try again.</p>
      <Link href="/tickets/lookup" className={`mt-5 ${ui.btnSecondary}`}>
        Find my ticket
      </Link>
    </div>
  );
}
