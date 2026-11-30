import "server-only";
import { db } from "@/shared/db/supabase";

export type TicketStatus = "confirmed" | "checked_in" | "waitlisted" | "cancelled";

export type Ticket = {
  ticket_code: string;
  full_name: string;
  status: TicketStatus;
  checked_in_at: string | null;
  /** Set when staff moved this person up from the waitlist. */
  promoted_at: string | null;
  event: {
    id: string;
    title: string;
    venue: string;
    starts_at: string;
    ends_at: string;
  };
};

/**
 * Loads a ticket by code. Only call this AFTER the caller has proven they own the ticket
 * (a valid link key, or a matching code + email/mobile). Email and mobile are not selected,
 * so the ticket page never shows contact details.
 */
export async function getTicket(ticketCode: string): Promise<Ticket | null> {
  const { data, error } = await db
    .from("registrations")
    .select("ticket_code, full_name, status, checked_in_at, promoted_at, event:events(id, title, venue, starts_at, ends_at)")
    .eq("ticket_code", ticketCode)
    .maybeSingle();

  if (error) throw new Error(`Could not load ticket: ${error.message}`);
  return data as Ticket | null;
}

/** Place in line for a waitlisted ticket (1 = next), or null if it isn't waitlisted. */
export async function getWaitlistPosition(ticketCode: string): Promise<number | null> {
  const { data, error } = await db.rpc("waitlist_position", { p_ticket_code: ticketCode });
  if (error) throw new Error(`Could not load waitlist position: ${error.message}`);
  return (data as number | null) ?? null;
}

/**
 * True only when the code AND the email or mobile belong to the same registration.
 * Returns a plain yes/no so a wrong guess learns nothing about which part was wrong.
 */
export async function ticketMatches(ticketCode: string, contact: { email?: string; mobile?: string }) {
  let query = db.from("registrations").select("id").eq("ticket_code", ticketCode);
  if (contact.email) query = query.eq("email", contact.email);
  else if (contact.mobile) query = query.eq("mobile", contact.mobile);
  else return false;

  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(`Could not look up ticket: ${error.message}`);
  return data !== null;
}
