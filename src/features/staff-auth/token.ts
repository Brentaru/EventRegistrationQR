import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/shared/env";

// Signing and checking the staff session cookie (an HS256 JWT). Kept apart from session.ts
// so proxy.ts can use it without loading the database client.
// The token holds only the staff id and role; the signature stops anyone editing it.

export const SESSION_COOKIE = "staff_session";

export type StaffRole = "organizer" | "door_staff";
export type SessionPayload = { staffId: string; role: StaffRole };

const key = new TextEncoder().encode(env.SESSION_SECRET);

export async function signSessionToken(payload: SessionPayload, expiresAt: Date) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(key);
}

/** Checks the signature and expiry. Returns null if the token is missing, edited or expired. */
export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    if (typeof payload.staffId !== "string") return null;
    if (payload.role !== "organizer" && payload.role !== "door_staff") return null;
    return { staffId: payload.staffId, role: payload.role };
  } catch {
    return null;
  }
}
