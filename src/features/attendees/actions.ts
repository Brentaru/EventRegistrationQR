"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { sendTicketEmail } from "@/shared/email/ticket-emails";
import { requireStaff } from "@/features/staff-auth/session";
import { db } from "@/shared/db/supabase";

export type StaffCancelState = { error?: string };

/**
 * Staff cancel a registration from the attendee list. The staff member comes from the session,
 * and the event id makes sure the ticket belongs to the list they are looking at. Checked-in
 * registrations are refused inside cancel_registration, under a row lock.
 */
export async function cancelRegistration(eventId: string, ticketCode: string): Promise<StaffCancelState> {
  const staff = await requireStaff();

  const { data, error } = await db.rpc("cancel_registration", {
    p_ticket_code: ticketCode,
    p_staff_id: staff.id,
    p_event_id: eventId,
  });
  if (error) {
    console.error("cancel_registration failed:", error.message);
    return { error: "Something went wrong. Please try again." };
  }

  switch ((data as { result: string }).result) {
    case "cancelled":
    case "already_cancelled":
      redirect(`/staff/events/${eventId}?cancelled=${encodeURIComponent(ticketCode)}`);
    case "checked_in":
      return { error: "Already checked in, so it can't be cancelled." };
    default:
      return { error: "Registration not found for this event." };
  }
}

export type PromoteState = { error?: string };

/**
 * Staff move the first person on the waitlist to Confirmed. promote_next locks the event and
 * re-counts, so it only works when a spot is really free, and always takes the person who has
 * waited longest.
 */
export async function promoteNext(eventId: string): Promise<PromoteState> {
  const staff = await requireStaff();

  const { data, error } = await db.rpc("promote_next", { p_event_id: eventId, p_staff_id: staff.id });
  if (error) {
    console.error("promote_next failed:", error.message);
    return { error: "Something went wrong. Please try again." };
  }

  const outcome = data as { result: string; ticket_code?: string };
  switch (outcome.result) {
    case "promoted": {
      const code = outcome.ticket_code!;
      // Tell the promoted person, after the response so staff never wait for the mail server.
      after(() => sendTicketEmail(code, "promoted"));
      redirect(`/staff/events/${eventId}?promoted=${encodeURIComponent(code)}`);
    }
    case "no_spot":
      return { error: "No free spot yet. Cancel a registration or raise the capacity first." };
    case "empty":
      return { error: "No one is on the waitlist." };
    case "ended":
      return { error: "This event has ended." };
    default:
      return { error: "Event not found." };
  }
}

export type UndoState = { error?: string };

/**
 * Staff undo a check-in from the attendee list (a wrong scan). undo_check_in locks the ticket
 * row, puts it back to Confirmed and records who did it in audit_logs.
 */
export async function undoCheckIn(eventId: string, ticketCode: string): Promise<UndoState> {
  const staff = await requireStaff();

  const { data, error } = await db.rpc("undo_check_in", {
    p_ticket_code: ticketCode,
    p_event_id: eventId,
    p_staff_id: staff.id,
  });
  if (error) {
    console.error("undo_check_in failed:", error.message);
    return { error: "Something went wrong. Please try again." };
  }

  switch ((data as { result: string }).result) {
    case "undone":
      redirect(`/staff/events/${eventId}?undone=${encodeURIComponent(ticketCode)}`);
    case "not_checked_in":
      return { error: "This ticket isn't checked in any more." };
    default:
      return { error: "Registration not found for this event." };
  }
}
