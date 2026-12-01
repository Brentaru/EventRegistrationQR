import "server-only";
import { db } from "@/shared/db/supabase";
import { toDateInput, toTimeInput } from "@/shared/time";
import { eventImageUrl } from "@/shared/event-image";
import type { EventFormValues, EventStatus } from "./schema";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type EditableEvent = {
  id: string;
  title: string;
  status: EventStatus;
  taken: number;
  /** Any registration at all (even cancelled) means tickets already carry the prefix. */
  hasRegistrations: boolean;
  /** Public URL of the current cover image, if any. */
  imageUrl: string | null;
  values: EventFormValues;
};

/** One event in the shape the edit form needs. Callers must pass requireOrganizer() first. */
export async function getEditableEvent(id: string): Promise<EditableEvent | null> {
  if (!UUID.test(id)) return null;

  const [{ data, error }, { count, error: countError }] = await Promise.all([
    db
      .from("event_summaries")
      .select("id, code_prefix, title, description, venue, starts_at, ends_at, capacity, status, taken, image_path")
      .eq("id", id)
      .maybeSingle(),
    db.from("registrations").select("id", { count: "exact", head: true }).eq("event_id", id),
  ]);
  if (error) throw new Error(`Could not load event: ${error.message}`);
  if (countError) throw new Error(`Could not count registrations: ${countError.message}`);
  if (!data) return null;

  return {
    id: data.id,
    title: data.title,
    status: data.status,
    taken: data.taken,
    hasRegistrations: (count ?? 0) > 0,
    imageUrl: eventImageUrl(data.image_path),
    values: {
      title: data.title,
      codePrefix: data.code_prefix,
      description: data.description,
      venue: data.venue,
      date: toDateInput(data.starts_at),
      startTime: toTimeInput(data.starts_at),
      endTime: toTimeInput(data.ends_at),
      capacity: String(data.capacity),
      status: data.status,
    },
  };
}
