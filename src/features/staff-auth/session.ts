import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/shared/db/supabase";
import {
  SESSION_COOKIE,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
  type StaffRole,
} from "./token";

const SESSION_HOURS = 8; // about one event day

export type Staff = { id: string; name: string; username: string; role: StaffRole };

export async function createSession(payload: SessionPayload) {
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  const token = await signSessionToken(payload, expiresAt);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // page JavaScript can't read it
    secure: process.env.NODE_ENV === "production", // HTTPS only once deployed
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * The real access check. Call it at the top of every staff page and staff server action.
 * proxy.ts only does a fast cookie check; this one also confirms the staff account still
 * exists in the database. Signed-out visitors are sent to the sign-in page.
 * Wrapped in React cache() so the header and the page share one check per request.
 */
export const requireStaff = cache(async (): Promise<Staff> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  if (!session) redirect("/staff/login");

  const { data } = await db
    .from("staff_users")
    .select("id, name, username, role")
    .eq("id", session.staffId)
    .maybeSingle();

  if (!data) redirect("/staff/login");
  return data as Staff;
});

/** For the sign-in page: true if a valid session cookie is present (no database call). */
export async function hasValidSession(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return (await verifySessionToken(token)) !== null;
}

/**
 * Like requireStaff(), but only Organizers get through. Used for event management: door staff
 * only check people in. Anyone else is sent back to the staff home page.
 */
export async function requireOrganizer(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role !== "organizer") redirect("/staff");
  return staff;
}
