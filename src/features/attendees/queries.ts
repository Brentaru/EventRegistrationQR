import "server-only";
import { db } from "@/shared/db/supabase";

// Staff-only reads. Every caller must have passed requireStaff() first, because these
// return attendee emails and mobile numbers.

export type StaffEvent = {
  id: string;
  title: string;
  venue: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  status: "draft" | "published" | "closed";
  taken: number; // Confirmed + Checked in
  checked_in: number;
};

export type Registration = {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  ticket_code: string;
  status: "confirmed" | "checked_in" | "waitlisted" | "cancelled";
  registered_at: string;
  checked_in_at: string | null;
};

const EVENT_COLUMNS = "id, title, venue, starts_at, ends_at, capacity, status, taken, checked_in";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** All events (drafts included, staff can see them), soonest first, with live counts. */
export async function listStaffEvents(): Promise<StaffEvent[]> {
  const { data, error } = await db.from("event_summaries").select(EVENT_COLUMNS).order("starts_at");
  if (error) throw new Error(`Could not load events: ${error.message}`);
  return data as StaffEvent[];
}

export async function getStaffEvent(id: string): Promise<StaffEvent | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await db.from("event_summaries").select(EVENT_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load event: ${error.message}`);
  return data as StaffEvent | null;
}

/** Every registration for one event, oldest first. */
export async function listRegistrations(eventId: string): Promise<Registration[]> {
  const { data, error } = await db
    .from("registrations")
    .select("id, full_name, email, mobile, ticket_code, status, registered_at, checked_in_at")
    .eq("event_id", eventId)
    .order("registered_at");
  if (error) throw new Error(`Could not load registrations: ${error.message}`);
  return data as Registration[];
}
