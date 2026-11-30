import Link from "next/link";
import { ui } from "@/shared/ui/classes";

// One message for every failure (unknown code, wrong key, wrong email or mobile), so a
// wrong guess reveals nothing: not even whether the ticket code exists.
export function TicketNotFound() {
  return (
    <div role="alert" className={`p-8 text-center ${ui.card}`}>
      <p className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600" aria-hidden="true">
        ✕
      </p>
      <p className="mt-3 font-display text-xl font-bold text-ink">Ticket not found</p>
      <p className="mt-1 text-sm text-slate-600">Check your ticket code and email or mobile number, then try again.</p>
      <Link href="/tickets/lookup" className={`mt-5 ${ui.btnSecondary}`}>
        Find my ticket
      </Link>
    </div>
  );
}
