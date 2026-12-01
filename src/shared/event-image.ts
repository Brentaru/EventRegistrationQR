import "server-only";
import { env } from "@/shared/env";

// Event cover images live in the public "event-images" Storage bucket; the events row keeps only
// the path inside it. Used by the events slice (cards, event page) and event-management (form).

export const EVENT_IMAGE_BUCKET = "event-images";

/** The public URL for a stored cover, or null when the event has no image. */
export function eventImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${env.SUPABASE_URL}/storage/v1/object/public/${EVENT_IMAGE_BUCKET}/${path}`;
}
