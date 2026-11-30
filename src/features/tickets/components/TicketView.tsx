import { isValidTicketKey } from "@/shared/ticket-link";
import { formatDate, formatDateTime, formatTimeRange } from "@/shared/time";
import { getTicket, getWaitlistPosition, type TicketStatus } from "../queries";
import { normalizeTicketCode } from "../schema";
import { ticketQrSvg } from "../qr";
import Link from "next/link";
import { CancelTicketForm } from "./CancelTicketForm";
import { TicketNotFound } from "./TicketNotFound";

const STATUS: Record<TicketStatus, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-800 ring-emerald-600/20" },
  checked_in: { label: "Checked in", className: "bg-amber-50 text-amber-900 ring-amber-600/30" },
  waitlisted: { label: "On waitlist", className: "bg-gray-100 text-gray-800 ring-gray-500/20" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-800 ring-red-600/20" },
};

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
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="bg-blue-600 px-5 py-4 text-white">
        <p className="text-sm font-medium text-blue-100">Your ticket</p>
        <h1 className="text-xl font-bold leading-tight">{event.title}</h1>
      </div>

      <div className="space-y-5 p-5">
        {ticket.status === "cancelled" && (
          <div role="status" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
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
          <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <p className="text-sm font-semibold">You&apos;re on the waitlist</p>
            {position !== null && (
              <p className="mt-1 text-3xl font-bold">
                #{position} <span className="text-base font-semibold">in line</span>
              </p>
            )}
            <p className="mt-2 text-sm">
              You don&apos;t have a spot yet, so this ticket won&apos;t get you in. If a spot opens up, staff move the
              first person in line up. Check this page again: your QR code appears here once you&apos;re confirmed.
            </p>
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-amber-900">Ticket code</p>
            <p className="font-mono text-2xl font-bold tracking-wider">{ticket.ticket_code}</p>
            <p className="mt-1 text-xs">Keep this code to find this page again.</p>
          </div>
        )}

        {ticket.status === "confirmed" && ticket.promoted_at && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
            <span aria-hidden="true">✓ </span>A spot opened up and you&apos;re off the waitlist. Your ticket is confirmed.
          </p>
        )}

        <dl className="grid grid-cols-[5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
          <dt className="font-medium text-gray-500">Name</dt>
          <dd className="font-semibold">{ticket.full_name}</dd>
          <dt className="font-medium text-gray-500">Date</dt>
          <dd>{formatDate(event.starts_at)}</dd>
          <dt className="font-medium text-gray-500">Time</dt>
          <dd>
            {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-gray-500">(Cebu time)</span>
          </dd>
          <dt className="font-medium text-gray-500">Venue</dt>
          <dd>{event.venue}</dd>
          <dt className="font-medium text-gray-500">Status</dt>
          <dd>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${status.className}`}
            >
              {status.label}
            </span>
            {ticket.status === "checked_in" && ticket.checked_in_at && (
              <span className="ml-2 text-gray-600">{formatDateTime(ticket.checked_in_at)}</span>
            )}
          </dd>
        </dl>

        {qrSvg && (
          <div className="flex flex-col items-center border-t border-dashed border-gray-300 pt-5">
            <div
              role="img"
              aria-label={`QR code for ticket ${ticket.ticket_code}`}
              className="w-64 max-w-full [&>svg]:h-auto [&>svg]:w-full"
              // Safe: the SVG is generated on our server from the ticket code, not from user HTML.
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-gray-500">Ticket code</p>
            <p className="font-mono text-3xl font-bold tracking-wider">{ticket.ticket_code}</p>
            <p className="mt-3 text-center text-sm text-gray-600">
              Show this QR code at the door. If it won&apos;t scan, staff can type the code.
            </p>
          </div>
        )}
      </div>

      {(ticket.status === "confirmed" || ticket.status === "waitlisted") && (
        <CancelTicketForm ticketCode={ticket.ticket_code} linkKey={linkKey} />
      )}
      {ticket.status === "checked_in" && (
        <p className="border-t border-gray-100 px-5 py-3 text-sm text-gray-600">
          You&apos;ve checked in, so this registration can no longer be cancelled.
        </p>
      )}

      <p className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-600">
        Lost this page? Find your ticket any time with your ticket code and email or mobile number.
      </p>
    </article>
  );
}

export function TicketSkeleton() {
  return (
    <div className="h-[36rem] animate-pulse rounded-2xl border border-gray-200 bg-gray-100" aria-busy="true" aria-label="Loading ticket" />
  );
}
