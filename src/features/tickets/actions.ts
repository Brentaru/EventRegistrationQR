"use server";

import { redirect } from "next/navigation";
import { db } from "@/shared/db/supabase";
import { isValidTicketKey, ticketPath } from "@/shared/ticket-link";
import { ticketMatches } from "./queries";
import { lookupSchema, parseContact, type LookupField } from "./schema";

export type LookupState = {
  notFound?: boolean;
  fieldErrors?: Partial<Record<LookupField, string>>;
  values?: Partial<Record<LookupField, string>>;
};

/**
 * Finds a ticket by code + email or mobile. On a match it sends the person to their private
 * ticket link. On any mismatch it only says "Ticket not found": no hint about which part was
 * wrong, and no details of anyone's ticket.
 */
export async function lookupTicket(_prev: LookupState, formData: FormData): Promise<LookupState> {
  const values = {
    ticketCode: String(formData.get("ticketCode") ?? ""),
    contact: String(formData.get("contact") ?? ""),
  };

  const parsed = lookupSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: LookupState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as LookupField] ??= issue.message;
    }
    return { fieldErrors, values };
  }

  const { ticketCode, contact } = parsed.data;
  const found = await ticketMatches(ticketCode, parseContact(contact));
  if (!found) return { notFound: true, values };

  redirect(ticketPath(ticketCode));
}

export type CancelState = { error?: string; value?: string };

/**
 * The attendee cancels their own registration. They must hold the private ticket link (its key
 * is checked again here) AND type the email they registered with, as the brief asks for
 * "ticket code + email". A forwarded link alone can't cancel someone's spot.
 */
export async function cancelOwnTicket(
  ticketCode: string,
  linkKey: string | undefined,
  _prev: CancelState,
  formData: FormData,
): Promise<CancelState> {
  const typed = String(formData.get("email") ?? "");
  if (!isValidTicketKey(ticketCode, linkKey)) return { error: "This ticket link isn't valid.", value: typed };

  const email = typed.trim().toLowerCase();
  if (!email) return { error: "Enter the email you registered with.", value: typed };

  const { data, error } = await db.rpc("cancel_registration", { p_ticket_code: ticketCode, p_email: email });
  if (error) {
    console.error("cancel_registration failed:", error.message);
    return { error: "Something went wrong. Please try again.", value: typed };
  }

  switch ((data as { result: string }).result) {
    case "cancelled":
    case "already_cancelled":
      redirect(ticketPath(ticketCode));
    case "checked_in":
      return { error: "You've already checked in, so this registration can't be cancelled.", value: typed };
    default:
      return { error: "That email doesn't match this ticket.", value: typed };
  }
}
