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
  taken: number; // Confirmed + Checked in (Waitlisted and Cancelled don't count)
  checked_in: number;
  waitlisted: number;
  /** Cover image path in Storage, or null (the screens then show the date tile). */
  image_path: string | null;
};

const COLUMNS = "id, title, description, venue, starts_at, ends_at, capacity, taken, checked_in, waitlisted, image_path";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Published events for attendees, soonest first. Past ones are included so the page can show them as "Ended". */
export async function listPublishedEvents(): Promise<EventSummary[]> {
  const { data, error } = await db
    .from("event_summaries")
    .select(COLUMNS)
    .eq("status", "published")
    .order("starts_at", { ascending: true });

  if (error) throw new Error(`Could not load events: ${error.message}`);
  return data;
}

/** One published event, or null if the id is malformed, unknown, or not published (Draft events stay hidden). */
export async function getPublishedEvent(id: string): Promise<EventSummary | null> {
  if (!UUID.test(id)) return null;

  const { data, error } = await db
    .from("event_summaries")
    .select(COLUMNS)
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw new Error(`Could not load event: ${error.message}`);
  return data;
}
