"use server";

import { redirect } from "next/navigation";
import { requireOrganizer } from "@/features/staff-auth/session";
import { db } from "@/shared/db/supabase";
import { eventSchema, type EventField, type EventFormValues } from "./schema";
import { deleteEventImage, readImageField, uploadEventImage } from "./images";

export type EventFormState = {
  /** Form-level message (unexpected error, event gone). */
  message?: string;
  fieldErrors?: Partial<Record<EventField, string>>;
  /** Problem with the picked cover image (too big, not an image). */
  imageError?: string;
  /** What was typed, so the form keeps it after an error. */
  values?: EventFormValues;
};

type SaveResult =
  | { result: "ok"; id: string }
  | { result: "below_taken"; taken: number }
  | { result: "not_found" | "prefix_taken" | "prefix_locked" | "draft_locked" };

const FIELDS: EventField[] = [
  "title",
  "codePrefix",
  "description",
  "venue",
  "date",
  "startTime",
  "endTime",
  "capacity",
  "status",
];

/**
 * Creates an event (eventId null) or saves changes to one. Organizers only. Field rules are
 * checked here; the rules that depend on registrations are checked inside save_event while
 * the event row is locked, so a registration can't slip in between the check and the save.
 */
export async function saveEvent(
  eventId: string | null,
  _prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requireOrganizer();

  const values = Object.fromEntries(FIELDS.map((f) => [f, String(formData.get(f) ?? "")])) as EventFormValues;

  const parsed = eventSchema.safeParse(values);
  // The cover image is optional. It is checked together with the fields, so every problem
  // shows at once. (Browsers can't refill a file input, so it has to be picked again.)
  const image = await readImageField(formData.get("image"));
  const imageError = typeof image === "string" ? image : undefined;
  const removeImage = formData.get("removeImage") === "1";

  if (!parsed.success) {
    const fieldErrors: EventFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as EventField;
      fieldErrors[field] ??= issue.message; // first problem per field
    }
    return { fieldErrors, imageError, values };
  }
  if (imageError) return { imageError, values };

  const e = parsed.data;

  // A brand-new event that is already over is almost always a typo in the date.
  if (eventId === null && new Date(e.endsAt) <= new Date()) {
    return { fieldErrors: { date: "This date and time are already in the past." }, values };
  }

  // The current cover, so a new upload or "Remove image" can delete the old file.
  let oldImagePath: string | null = null;
  if (eventId !== null) {
    const { data: current } = await db.from("events").select("image_path").eq("id", eventId).maybeSingle();
    oldImagePath = current?.image_path ?? null;
  }

  const { data, error } = await db.rpc("save_event", {
    p_id: eventId,
    p_code_prefix: e.codePrefix,
    p_title: e.title,
    p_description: e.description,
    p_venue: e.venue,
    p_starts_at: e.startsAt,
    p_ends_at: e.endsAt,
    p_capacity: e.capacity,
    p_status: e.status,
  });

  if (error) {
    console.error("save_event failed:", error.message);
    return { message: "Something went wrong saving the event. Please try again.", values };
  }

  const outcome = data as SaveResult;
  switch (outcome.result) {
    case "ok": {
      // The event is saved; now the cover image. If this part fails, the event stays saved and
      // the next page says the image didn't go through.
      let imageFailed = false;
      if (image && typeof image !== "string") {
        try {
          const path = await uploadEventImage(outcome.id, image);
          const { error: updateError } = await db.from("events").update({ image_path: path }).eq("id", outcome.id);
          if (updateError) throw new Error(updateError.message);
          if (oldImagePath) await deleteEventImage(oldImagePath);
        } catch (err) {
          console.error("Event image upload failed:", err);
          imageFailed = true;
        }
      } else if (removeImage && oldImagePath) {
        const { error: clearError } = await db.from("events").update({ image_path: null }).eq("id", outcome.id);
        if (clearError) {
          console.error("Could not remove event image:", clearError.message);
          imageFailed = true;
        } else {
          await deleteEventImage(oldImagePath);
        }
      }
      const saved = eventId === null ? "created" : "updated";
      redirect(`/staff/events/${outcome.id}?saved=${saved}${imageFailed ? "&image=failed" : ""}`);
    }
    case "below_taken":
      return {
        message: "Capacity is lower than the number of people already registered.",
        fieldErrors: {
          capacity: `${outcome.taken} ${outcome.taken === 1 ? "person is" : "people are"} already registered, so capacity can't go below ${outcome.taken}.`,
        },
        values,
      };
    case "prefix_taken":
      return { fieldErrors: { codePrefix: `Another event already uses ${e.codePrefix}. Pick different letters.` }, values };
    case "prefix_locked":
      return {
        fieldErrors: { codePrefix: "Tickets were already issued with this prefix, so it can't change." },
        values,
      };
    case "draft_locked":
      return {
        fieldErrors: { status: "People already registered, so this event can't go back to Draft. Close it instead." },
        values,
      };
    case "not_found":
      return { message: "This event no longer exists.", values };
  }
}
