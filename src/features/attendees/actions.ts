"use server";

import { redirect } from "next/navigation";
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
