import Link from "next/link";
import { isValidTicketKey } from "@/shared/ticket-link";
import { formatDate, formatDateTime, formatTimeRange } from "@/shared/time";
import { LogoMark } from "@/shared/ui/Logo";
import { ui } from "@/shared/ui/classes";
import { getTicket, getWaitlistPosition, type TicketStatus } from "../queries";
import { normalizeTicketCode } from "../schema";
import { ticketQrSvg } from "../qr";
import { CancelTicketForm } from "./CancelTicketForm";
import { TicketNotFound } from "./TicketNotFound";

const STATUS: Record<TicketStatus, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-800 ring-emerald-600/20" },
  checked_in: { label: "Checked in", className: "bg-brand-50 text-brand-800 ring-brand-600/20" },
  waitlisted: { label: "On waitlist", className: "bg-amber-50 text-amber-900 ring-amber-600/30" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-800 ring-red-600/20" },
};

/** The tear line between the ticket stub and the QR: a dashed rule with a notch on each side. */
function Perforation() {
  return (
    <div className="relative h-6" aria-hidden="true">
      <span className="absolute -left-3 top-0 h-6 w-6 rounded-full border border-slate-200/80 bg-canvas" />
      <span className="absolute -right-3 top-0 h-6 w-6 rounded-full border border-slate-200/80 bg-canvas" />
      <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-slate-200" />
    </div>
  );
}

export async function TicketView({ code, linkKey }: { code: string; linkKey: string | undefined }) {
  let ticketCode: string;
  try {
    ticketCode = normalizeTicketCode(decodeURIComponent(code));
  } catch {
    return <TicketNotFound />; // malformed URL like /tickets/%E0
  }

  // Check the private link key BEFORE touching the database, so a guessed code costs nothing
  // and learns nothing.
  if (!isValidTicketKey(ticketCode, linkKey)) return <TicketNotFound />;

  const ticket = await getTicket(ticketCode);
  if (!ticket) return <TicketNotFound />;

  const { event } = ticket;
  const status = STATUS[ticket.status];
  // Only a confirmed (or already used) ticket gets a QR code. Waitlisted and cancelled don't.
  const showQr = ticket.status === "confirmed" || ticket.status === "checked_in";
  const qrSvg = showQr ? await ticketQrSvg(ticket.ticket_code) : null;
  const position = ticket.status === "waitlisted" ? await getWaitlistPosition(ticket.ticket_code) : null;

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-brand-900/10">
      <div className="relative bg-brand-700 px-6 pb-5 pt-5 text-white">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-white p-1">
            <LogoMark className="h-5 w-5" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent-300">Your ticket</p>
        </div>
        <h1 className="mt-3 text-2xl font-bold leading-tight">{event.title}</h1>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-accent-500" aria-hidden="true" />
      </div>

      <div className="space-y-5 px-6 pb-2 pt-5">
        {ticket.status === "cancelled" && (
          <div role="status" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
            <p className="font-semibold">This registration is cancelled.</p>
            <p className="mt-1">
              The ticket no longer works at the door.{" "}
              <Link href={`/events/${event.id}`} className="font-semibold underline">
                See the event
              </Link>{" "}
              to register again if spots are open.
            </p>
          </div>
        )}

        {ticket.status === "waitlisted" && (
          <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <p className="text-sm font-semibold">You&apos;re on the waitlist</p>
            {position !== null && (
              <p className="mt-1 font-display text-4xl font-bold">
                #{position} <span className="text-base font-semibold">in line</span>
              </p>
            )}
            <p className="mt-2 text-sm">
              You don&apos;t have a spot yet, so this ticket won&apos;t get you in. If a spot opens up, staff move the
              first person in line up. Check this page again: your QR code appears here once you&apos;re confirmed.
            </p>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-amber-900">Ticket code</p>
            <p className="font-mono text-2xl font-bold tracking-wider">{ticket.ticket_code}</p>
            <p className="mt-1 text-xs">Keep this code to find this page again.</p>
          </div>
        )}

        {ticket.status === "confirmed" && ticket.promoted_at && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-900"
          >
            <span aria-hidden="true">✓ </span>A spot opened up and you&apos;re off the waitlist. Your ticket is confirmed.
          </p>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div className="col-span-2">
            <dt className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Name</dt>
            <dd className="mt-0.5 text-base font-semibold">{ticket.full_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Date</dt>
            <dd className="mt-0.5 font-medium">{formatDate(event.starts_at)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Time</dt>
            <dd className="mt-0.5 font-medium">
              {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-slate-500">(Cebu time)</span>
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Venue</dt>
            <dd className="mt-0.5 font-medium">{event.venue}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Status</dt>
            <dd className="mt-1">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${status.className}`}
              >
                {status.label}
              </span>
              {ticket.status === "checked_in" && ticket.checked_in_at && (
                <span className="ml-2 text-slate-600">{formatDateTime(ticket.checked_in_at)}</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {qrSvg && (
        <>
          <Perforation />
          <div className="flex flex-col items-center px-6 pb-6 pt-2">
            <div className="relative p-3">
              {/* Scanner-style corners in the brand orange */}
              <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-lg border-l-4 border-t-4 border-accent-500" aria-hidden="true" />
              <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-lg border-r-4 border-t-4 border-accent-500" aria-hidden="true" />
              <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-lg border-b-4 border-l-4 border-accent-500" aria-hidden="true" />
              <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-lg border-b-4 border-r-4 border-accent-500" aria-hidden="true" />
              <div
                role="img"
                aria-label={`QR code for ticket ${ticket.ticket_code}`}
                className="w-60 max-w-full [&>svg]:h-auto [&>svg]:w-full"
                // Safe: the SVG is generated on our server from the ticket code, not from user HTML.
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Ticket code</p>
            <p className="font-mono text-3xl font-bold tracking-wider text-ink">{ticket.ticket_code}</p>
            <p className="mt-3 max-w-xs text-center text-sm text-slate-600">
              Show this QR code at the door. If it won&apos;t scan, staff can type the code.
            </p>
          </div>
        </>
      )}

      {(ticket.status === "confirmed" || ticket.status === "waitlisted") && (
        <CancelTicketForm ticketCode={ticket.ticket_code} linkKey={linkKey} />
      )}
      {ticket.status === "checked_in" && (
        <p className="border-t border-slate-100 px-6 py-3 text-sm text-slate-600">
          You&apos;ve checked in, so this registration can no longer be cancelled.
        </p>
      )}

      <p className="border-t border-slate-100 bg-canvas px-6 py-3 text-xs text-slate-600">
        Lost this page?{" "}
        <Link href="/tickets/lookup" className={ui.link}>
          Find your ticket
        </Link>{" "}
        any time with your ticket code and email or mobile number.
      </p>
    </article>
  );
}

export function TicketSkeleton() {
  return (
    <div
      className="h-[36rem] animate-pulse rounded-3xl border border-slate-200 bg-white"
      aria-busy="true"
      aria-label="Loading ticket"
    />
  );
}
