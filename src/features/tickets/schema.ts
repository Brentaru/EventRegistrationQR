import { z } from "zod";

/** Ticket codes are stored upper-case; people may type them in lower-case or with spaces. */
export function normalizeTicketCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

// Ticket lookup: ticket code + (email OR mobile) in one box. We work out which one was typed.
export const lookupSchema = z.object({
  ticketCode: z
    .string()
    .transform(normalizeTicketCode)
    .pipe(z.string().min(1, "Enter your ticket code.")),
  contact: z.string().trim().min(1, "Enter the email or mobile number you registered with."),
});

export type LookupField = keyof z.infer<typeof lookupSchema>;

/** "juan@x.com" → email (lower-case); "0917 123 4567" → mobile (digits only). */
export function parseContact(raw: string): { email: string } | { mobile: string } {
  if (raw.includes("@")) return { email: raw.trim().toLowerCase() };
  return { mobile: raw.replace(/[\s-]/g, "") };
}
