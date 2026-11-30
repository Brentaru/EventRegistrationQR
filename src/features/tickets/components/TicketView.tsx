import Link from "next/link";
import { isValidTicketKey } from "@/shared/ticket-link";
import { formatDate, formatDateTime, formatTimeRange } from "@/shared/time";
import { Wordmark } from "@/shared/ui/Logo";
import { ui } from "@/shared/ui/classes";
import { getTicket, getWaitlistPosition, type TicketStatus } from "../queries";
import { normalizeTicketCode } from "../schema";
import { ticketQrSvg } from "../qr";
import { CancelTicketForm } from "./CancelTicketForm";
import { TicketNotFound } from "./TicketNotFound";

const STATUS: Record<TicketStatus, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "border-emerald-700 text-emerald-800" },
  checked_in: { label: "Checked in", className: "border-brand-700 text-brand-700" },
  waitlisted: { label: "On waitlist", className: "border-amber-600 text-amber-800" },
  cancelled: { label: "Cancelled", className: "border-red-700 bg-red-700 text-white" },
};

const FIELD_LABEL = "font-display text-sm font-semibold uppercase tracking-wider text-ink/55";

/** The tear line between the ticket stub and the QR: a dashed rule with a notch on each side. */
function Perforation() {
  return (
    <div className="relative h-7" aria-hidden="true">
      <span className="absolute -left-[0.95rem] top-0 h-7 w-7 rounded-full border-2 border-ink bg-canvas" />
      <span className="absolute -right-[0.95rem] top-0 h-7 w-7 rounded-full border-2 border-ink bg-canvas" />
      <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-ink/30" />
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
    <article className="overflow-hidden border-2 border-ink bg-white">
      <div className="px-6 pt-5">
        <div className="flex items-center justify-between gap-3 border-b border-ink/15 pb-3">
          <Wordmark height={20} />
          <p className="font-display text-base font-bold uppercase tracking-[0.2em] text-ink/60">Admit one</p>
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight">{event.title}</h1>
      </div>

      <div className="space-y-5 px-6 pb-3 pt-5">
        {ticket.status === "cancelled" && (
          <div role="status" className="border-l-4 border-red-700 bg-red-50 p-3.5 text-sm text-red-900">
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
          <div role="status" className="border-l-4 border-amber-500 bg-amber-50 p-4 text-amber-950">
            <p className="text-sm font-semibold">You&apos;re on the waitlist</p>
            {position !== null && (
              <p className="mt-1 font-display text-5xl font-bold leading-none">
                #{position} <span className="text-xl font-semibold uppercase">in line</span>
              </p>
            )}
            <p className="mt-3 text-sm">
              You don&apos;t have a spot yet, so this ticket won&apos;t get you in. If a spot opens up, staff move the
              first person in line up. Check this page again: your QR code appears here once you&apos;re confirmed.
            </p>
            <p className="mt-3 font-display text-sm font-semibold uppercase tracking-wider text-amber-900">Ticket code</p>
            <p className="font-mono text-2xl font-semibold tracking-wider">{ticket.ticket_code}</p>
            <p className="mt-1 text-xs">Keep this code to find this page again.</p>
          </div>
        )}

        {ticket.status === "confirmed" && ticket.promoted_at && (
          <p role="status" className="border-l-4 border-emerald-600 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-900">
            A spot opened up and you&apos;re off the waitlist. Your ticket is confirmed.
          </p>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div className="col-span-2">
            <dt className={FIELD_LABEL}>Name</dt>
            <dd className="text-lg font-semibold">{ticket.full_name}</dd>
          </div>
          <div>
            <dt className={FIELD_LABEL}>Date</dt>
            <dd className="font-medium">{formatDate(event.starts_at)}</dd>
          </div>
          <div>
            <dt className={FIELD_LABEL}>Time</dt>
            <dd className="font-medium">
              {formatTimeRange(event.starts_at, event.ends_at)} <span className="text-ink/55">(Cebu time)</span>
            </dd>
          </div>
          <div className="col-span-2">
            <dt className={FIELD_LABEL}>Venue</dt>
            <dd className="font-medium">{event.venue}</dd>
          </div>
          <div className="col-span-2">
            <dt className={FIELD_LABEL}>Status</dt>
            <dd className="mt-0.5">
              <span
                className={`inline-flex items-center rounded-sm border px-1.5 py-px font-display text-sm font-bold uppercase tracking-wider ${status.className}`}
              >
                {status.label}
              </span>
              {ticket.status === "checked_in" && ticket.checked_in_at && (
                <span className="ml-2 text-sm text-ink/70">{formatDateTime(ticket.checked_in_at)}</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {qrSvg && (
        <>
          <Perforation />
          <div className="flex flex-col items-center px-6 pb-6 pt-3">
            <div
              role="img"
              aria-label={`QR code for ticket ${ticket.ticket_code}`}
              className="w-60 max-w-full [&>svg]:h-auto [&>svg]:w-full"
              // Safe: the SVG is generated on our server from the ticket code, not from user HTML.
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className={`mt-2 ${FIELD_LABEL}`}>Ticket code</p>
            <p className="font-mono text-3xl font-semibold tracking-wider">{ticket.ticket_code}</p>
            <p className="mt-3 max-w-xs text-center text-sm text-ink/70">
              Show this QR code at the door. If it won&apos;t scan, staff can type the code.
            </p>
          </div>
        </>
      )}

      {(ticket.status === "confirmed" || ticket.status === "waitlisted") && (
        <CancelTicketForm ticketCode={ticket.ticket_code} linkKey={linkKey} />
      )}
      {ticket.status === "checked_in" && (
        <p className="border-t border-ink/15 px-6 py-3 text-sm text-ink/70">
          You&apos;ve checked in, so this registration can no longer be cancelled.
        </p>
      )}

      <p className="border-t border-ink/15 bg-canvas px-6 py-3 text-xs text-ink/70">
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
      className="h-[36rem] animate-pulse border-2 border-ink/20 bg-white"
      aria-busy="true"
      aria-label="Loading ticket"
    />
  );
}
