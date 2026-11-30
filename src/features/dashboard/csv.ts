import type { Registration } from "@/features/attendees/queries";
import { formatCsvDateTime } from "@/shared/time";

// The attendee list as a CSV file that opens cleanly in Excel:
// - UTF-8 with a byte order mark, so names like "Peña" don't turn into "PeÃ±a".
// - CRLF line endings and every field in double quotes (RFC 4180).
// - Mobile numbers written as ="09171234567", so Excel keeps the leading 0.
// - Any other cell that starts with = + - @ or a tab/return gets a leading ' so Excel shows it as
//   text instead of running it as a formula (CSV injection). Names and emails are typed by the
//   public, so this matters.

const STATUS_LABEL: Record<Registration["status"], string> = {
  confirmed: "Confirmed",
  checked_in: "Checked in",
  waitlisted: "Waitlisted",
  cancelled: "Cancelled",
};

const HEADER = [
  "Full name",
  "Email",
  "Mobile",
  "Ticket code",
  "Status",
  "Waitlist position",
  "Registered at (Cebu time)",
  "Checked in at (Cebu time)",
  "Cancelled at (Cebu time)",
  "Promoted from waitlist at (Cebu time)",
];

const FORMULA_START = /^[=+\-@\t\r]/;

function quote(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/** A text cell, made safe against formula injection. */
export function textCell(value: string): string {
  return quote(FORMULA_START.test(value) ? `'${value}` : value);
}

/** A mobile number cell that keeps its leading 0 in Excel. Mobiles are checked as ^09\d{9}$ on save. */
export function mobileCell(mobile: string): string {
  return /^\d+$/.test(mobile) ? quote(`="${mobile}"`) : textCell(mobile);
}

export function attendeesCsv(rows: Registration[]): string {
  // Rows arrive in waitlist order (registered_at, id), the same order promote_next uses.
  let position = 0;
  const lines = rows.map((r) => {
    const waitlistPosition = r.status === "waitlisted" ? String(++position) : "";
    return [
      textCell(r.full_name),
      textCell(r.email),
      mobileCell(r.mobile),
      textCell(r.ticket_code),
      textCell(STATUS_LABEL[r.status]),
      textCell(waitlistPosition),
      textCell(formatCsvDateTime(r.registered_at)),
      textCell(formatCsvDateTime(r.checked_in_at)),
      textCell(formatCsvDateTime(r.cancelled_at)),
      textCell(formatCsvDateTime(r.promoted_at)),
    ].join(",");
  });
  return "﻿" + [HEADER.map(quote).join(","), ...lines].join("\r\n") + "\r\n";
}

/** "cebu-dev-meetup-2026-attendees.csv" */
export function csvFileName(title: string): string {
  const slug = title
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .slice(0, 60);
  return `${slug || "event"}-attendees.csv`;
}
