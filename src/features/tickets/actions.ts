"use server";

import { redirect } from "next/navigation";
import { ticketPath } from "@/shared/ticket-link";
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
