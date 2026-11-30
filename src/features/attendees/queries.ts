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
  waitlisted: number;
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
  cancelled_at: string | null;
  /** Staff name, or null when the attendee cancelled it themselves. */
  cancelled_by_name: string | null;
  /** Set when staff moved this person up from the waitlist. */
  promoted_at: string | null;
  promoted_by_name: string | null;
};

const EVENT_COLUMNS = "id, title, venue, starts_at, ends_at, capacity, status, taken, checked_in, waitlisted";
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
    .select(
      "id, full_name, email, mobile, ticket_code, status, registered_at, checked_in_at, cancelled_at, promoted_at, " +
        // registrations has several links to staff_users (checked_in_by, cancelled_by, promoted_by);
        // name the ones we mean.
        "canceller:staff_users!registrations_cancelled_by_fkey(name), " +
        "promoter:staff_users!registrations_promoted_by_fkey(name)",
    )
    .eq("event_id", eventId)
    // Same order as the waitlist itself (promote_next): registration time, then id.
    .order("registered_at")
    .order("id");
  if (error) throw new Error(`Could not load registrations: ${error.message}`);

  type Row = Omit<Registration, "cancelled_by_name" | "promoted_by_name"> & {
    canceller: { name: string } | null;
    promoter: { name: string } | null;
  };
  return (data as unknown as Row[]).map(({ canceller, promoter, ...r }) => ({
    ...r,
    cancelled_by_name: canceller?.name ?? null,
    promoted_by_name: promoter?.name ?? null,
  }));
}
