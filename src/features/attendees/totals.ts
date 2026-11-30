import type { Registration } from "./queries";

/**
 * Totals for the top of the attendee list, worked out from the same rows the table shows, so
 * the numbers always match the table. "Registered" follows the booking rules: Confirmed +
 * Checked in. Waitlisted and Cancelled (Level 2) don't count.
 */
export function attendeeTotals(rows: Registration[]) {
  const registered = rows.filter((r) => r.status === "confirmed" || r.status === "checked_in").length;
  const checkedIn = rows.filter((r) => r.status === "checked_in").length;
  return { registered, checkedIn };
}

/**
 * The waitlist in line order. Rows arrive sorted by registration time then id, the same order
 * promote_next uses, so position 1 here is exactly who Promote will move up.
 */
export function waitlistOrder(rows: Registration[]): Registration[] {
  return rows.filter((r) => r.status === "waitlisted");
}

/** Case-insensitive match on name or ticket code. */
export function matchesSearch(row: Registration, q: string): boolean {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return row.full_name.toLowerCase().includes(needle) || row.ticket_code.toLowerCase().includes(needle);
}
