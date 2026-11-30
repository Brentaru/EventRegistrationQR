import Link from "next/link";
import { ui } from "@/shared/ui/classes";

// One message for every failure (unknown code, wrong key, wrong email or mobile), so a
// wrong guess reveals nothing: not even whether the ticket code exists.
export function TicketNotFound() {
  return (
    <div role="alert" className={`p-7 text-center ${ui.card}`}>
      <p className="text-2xl font-extrabold tracking-tight leading-tight">Ticket not found</p>
      <p className="mt-2 text-ink/65">Check your ticket code and email or mobile number, then try again.</p>
      <Link href="/tickets/lookup" className={`mt-5 ${ui.btnSecondary}`}>
        Find my ticket
      </Link>
    </div>
  );
}
