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

/** Case-insensitive match on name or ticket code. */
export function matchesSearch(row: Registration, q: string): boolean {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return row.full_name.toLowerCase().includes(needle) || row.ticket_code.toLowerCase().includes(needle);
}
