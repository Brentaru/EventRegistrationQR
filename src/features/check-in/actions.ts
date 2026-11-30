"use server";

import { env } from "@/shared/env";
import { db } from "@/shared/db/supabase";
import { requireStaff } from "@/features/staff-auth/session";
import { getCheckInCounts, type CheckInCounts } from "./queries";

export type CheckInResult =
  | { kind: "checked_in"; fullName: string; ticketCode: string; at: string }
  | { kind: "already_checked_in"; fullName: string; ticketCode: string; at: string }
  | { kind: "invalid"; typed: string }
  | { kind: "waitlisted" | "cancelled" | "not_event_day"; ticketCode: string }
  | { kind: "undone"; fullName: string; ticketCode: string }
  | { kind: "undo_failed"; ticketCode: string }
  | { kind: "empty" }
  | { kind: "error" };

export type CheckInState = {
  result?: CheckInResult;
  seq: number;
  /** Fresh counter numbers after a check-in or undo that changed them. */
  counts?: CheckInCounts;
};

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
  const next = await runCheckIn(eventId, prev, formData);
  // Results that don't change the numbers (Already checked in, Invalid, …) carry no counts.
  // Keep the last ones, so the counter never jumps back to the count from page load.
  return next.counts ? next : { ...next, counts: prev.counts };
}

async function runCheckIn(eventId: string, prev: CheckInState, formData: FormData): Promise<CheckInState> {
  const staff = await requireStaff();
  const seq = prev.seq + 1; // lets the screen tell "same result again" from "no new result"

  if (formData.get("intent") === "undo") return withCounts(eventId, await undoCheckIn(eventId, staff.id, seq, formData));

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
      return withCounts(eventId, {
        seq,
        result: { kind: r.result, fullName: r.full_name!, ticketCode: r.ticket_code!, at: r.checked_in_at! },
      });
    case "already_checked_in":
      return { seq, result: { kind: r.result, fullName: r.full_name!, ticketCode: r.ticket_code!, at: r.checked_in_at! } };
    case "invalid":
      return { seq, result: { kind: "invalid", typed: typed.toUpperCase() } };
    default:
      return { seq, result: { kind: r.result, ticketCode: r.ticket_code! } };
  }
}

/**
 * The Undo button on a result card posts to the same action with intent=undo, so the card
 * below the code box simply shows the undo result next. undo_check_in locks the ticket row,
 * resets it to Confirmed and writes who undid it to audit_logs, all in one transaction.
 */
async function undoCheckIn(eventId: string, staffId: string, seq: number, formData: FormData): Promise<CheckInState> {
  const ticketCode = String(formData.get("ticketCode") ?? "").trim().toUpperCase();
  if (!ticketCode || !UUID.test(eventId)) return { seq, result: { kind: "undo_failed", ticketCode } };

  const { data, error } = await db.rpc("undo_check_in", {
    p_ticket_code: ticketCode,
    p_event_id: eventId,
    p_staff_id: staffId,
  });
  if (error) {
    console.error("undo_check_in failed:", error.message);
    return { seq, result: { kind: "error" } };
  }

  const r = data as { result: "undone" | "not_found" | "not_checked_in"; full_name?: string };
  return r.result === "undone"
    ? { seq, result: { kind: "undone", fullName: r.full_name!, ticketCode } }
    : { seq, result: { kind: "undo_failed", ticketCode } };
}

/** Adds the counter numbers to a result. A failed count never hides the check-in result. */
async function withCounts(eventId: string, state: CheckInState): Promise<CheckInState> {
  try {
    return { ...state, counts: (await getCheckInCounts(eventId)) ?? undefined };
  } catch (e) {
    console.error(e);
    return state;
  }
}

/**
 * The counter on the check-in screen calls this every few seconds, so it also shows check-ins
 * made on other phones at the door.
 */
export async function refreshCheckInCounts(eventId: string): Promise<CheckInCounts | null> {
  await requireStaff();
  if (!UUID.test(eventId)) return null;
  return getCheckInCounts(eventId);
}
