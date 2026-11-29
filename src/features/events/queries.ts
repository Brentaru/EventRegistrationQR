import "server-only";
import { db } from "@/shared/db/supabase";

export type EventSummary = {
  id: string;
  title: string;
  description: string;
  venue: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  taken: number; // Confirmed + Checked in
  checked_in: number;
};

const COLUMNS = "id, title, description, venue, starts_at, ends_at, capacity, taken, checked_in";

/** Published events for attendees, soonest first. Past ones are included so the list can mark them "Ended". */
export async function listPublishedEvents(): Promise<EventSummary[]> {
  const { data, error } = await db
    .from("event_summaries")
    .select(COLUMNS)
    .eq("status", "published")
    .order("starts_at", { ascending: true });

  if (error) throw new Error(`Could not load events: ${error.message}`);
  return data;
}
