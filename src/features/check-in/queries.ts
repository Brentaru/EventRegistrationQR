import "server-only";
import { db } from "@/shared/db/supabase";

export type CheckInEvent = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
  status: string;
};

/**
 * Events staff can check people in for: every event that isn't a draft, soonest first.
 * Staff-only: callers must have passed requireStaff().
 */
export async function listCheckInEvents(): Promise<CheckInEvent[]> {
  const { data, error } = await db
    .from("events")
    .select("id, title, starts_at, ends_at, status")
    .neq("status", "draft")
    .order("starts_at", { ascending: true });

  if (error) throw new Error(`Could not load events: ${error.message}`);
  return data;
}
