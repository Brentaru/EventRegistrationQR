"use server";

import { env } from "@/shared/env";
import { db } from "@/shared/db/supabase";
import { requireStaff } from "@/features/staff-auth/session";

export type CheckInResult =
  | { kind: "checked_in"; fullName: string; ticketCode: string; at: string }
  | { kind: "already_checked_in"; fullName: string; ticketCode: string; at: string }
  | { kind: "invalid"; typed: string }
  | { kind: "waitlisted" | "cancelled" | "not_event_day"; ticketCode: string }
  | { kind: "empty" }
  | { kind: "error" };

export type CheckInState = { result?: CheckInResult; seq: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type DbResult = {
  result: "checked_in" | "already_checked_in" | "invalid" | "waitlisted" | "cancelled" | "not_event_day";
  full_name?: string;
  ticket_code?: string;
  checked_in_at?: string;
};

/**
 * Checks a ticket in. The two checks from the brief run inside the database function
 * check_in_ticket, in order: (1) does this code belong to the selected event, (2) what is its
 * status. It locks the ticket row, so two scanners on the same ticket can't both get
 * "Checked in". The staff member comes from the session, never from the form.
 */
export async function checkInTicket(eventId: string, prev: CheckInState, formData: FormData): Promise<CheckInState> {
  const staff = await requireStaff();
  const seq = prev.seq + 1; // lets the screen tell "same result again" from "no new result"

  const typed = String(formData.get("ticketCode") ?? "").trim();
  if (!typed) return { seq, result: { kind: "empty" } };
  if (!UUID.test(eventId)) return { seq, result: { kind: "invalid", typed } };

  const { data, error } = await db.rpc("check_in_ticket", {
    p_event_id: eventId,
    p_ticket_code: typed,
    p_staff_id: staff.id,
    p_event_day_only: env.CHECKIN_EVENT_DAY_ONLY,
  });

  if (error) {
    console.error("check_in_ticket failed:", error.message);
    return { seq, result: { kind: "error" } };
  }

  const r = data as DbResult;
  switch (r.result) {
    case "checked_in":
    case "already_checked_in":
      return { seq, result: { kind: r.result, fullName: r.full_name!, ticketCode: r.ticket_code!, at: r.checked_in_at! } };
    case "invalid":
      return { seq, result: { kind: "invalid", typed: typed.toUpperCase() } };
    default:
      return { seq, result: { kind: r.result, ticketCode: r.ticket_code! } };
  }
}
