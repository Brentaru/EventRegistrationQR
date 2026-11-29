import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/shared/env";

// Private ticket links. The ticket page URL carries a key that only this server can make:
// an HMAC of the ticket code. Someone who guesses or edits a code (CDM-000001) has no
// valid key, so they see nothing; without the link, the owner can still find the ticket
// with code + email on the lookup page.
// Used by registration (to send people to their ticket) and tickets (to check the key).

// Derive a separate key so ticket links and session cookies never share one.
const key = createHmac("sha256", env.SESSION_SECRET).update("ticket-link:v1").digest();

/** 128-bit key, base64url (22 characters). */
export function ticketKey(ticketCode: string): string {
  return createHmac("sha256", key).update(ticketCode).digest("base64url").slice(0, 22);
}

export function isValidTicketKey(ticketCode: string, candidate: string | undefined): boolean {
  if (!candidate) return false;
  const expected = Buffer.from(ticketKey(ticketCode));
  const given = Buffer.from(candidate);
  // Constant-time compare so the key can't be guessed one character at a time.
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function ticketPath(ticketCode: string): string {
  return `/tickets/${encodeURIComponent(ticketCode)}?k=${ticketKey(ticketCode)}`;
}
