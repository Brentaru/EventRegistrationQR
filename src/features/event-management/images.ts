import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/shared/db/supabase";
import { EVENT_IMAGE_BUCKET } from "@/shared/event-image";

// Cover image upload for the event form. The file type is decided from the file's first bytes,
// not from its name or the browser's claim, so a renamed file can't slip through.

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB, the same limit the bucket enforces

type ImageKind = { ext: "jpg" | "png" | "webp"; contentType: string };

function sniff(bytes: Uint8Array): ImageKind | null {
  const b = bytes;
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", contentType: "image/jpeg" };
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    return { ext: "png", contentType: "image/png" };
  }
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (b.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", contentType: "image/webp" };
  return null;
}

export type CheckedImage = { bytes: Uint8Array; kind: ImageKind };

/**
 * Reads the "image" field. Returns null when no file was picked, an error message when the file
 * can't be used, or the checked file.
 */
export async function readImageField(value: FormDataEntryValue | null): Promise<CheckedImage | string | null> {
  if (!(value instanceof File) || value.size === 0) return null;
  if (value.size > MAX_IMAGE_BYTES) return "That image is too big. Use one under 2 MB.";
  const bytes = new Uint8Array(await value.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return "Use a JPG, PNG or WebP image.";
  return { bytes, kind };
}

/** Uploads a checked image for an event and returns its path in the bucket. */
export async function uploadEventImage(eventId: string, image: CheckedImage): Promise<string> {
  const path = `${eventId}/${randomUUID()}.${image.kind.ext}`;
  const { error } = await db.storage.from(EVENT_IMAGE_BUCKET).upload(path, image.bytes, {
    contentType: image.kind.contentType,
    cacheControl: "31536000", // paths are never reused, so the file can be cached for a year
    upsert: false,
  });
  if (error) throw new Error(`Image upload failed: ${error.message}`);
  return path;
}

/** Deletes a stored image. A failure is only logged: a leftover file does no harm. */
export async function deleteEventImage(path: string): Promise<void> {
  const { error } = await db.storage.from(EVENT_IMAGE_BUCKET).remove([path]);
  if (error) console.error("Could not delete old event image:", error.message);
}
