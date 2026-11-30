import { z } from "zod";
import { fromCebuInputs, toDateInput } from "@/shared/time";

// Event form rules. The server action runs these first; the database repeats the key ones
// (end after start, capacity >= 1, prefix format) as check constraints, and save_event handles
// the rules that depend on registrations (capacity vs. registered, prefix and Draft locks).

export const EVENT_STATUSES = ["draft", "published", "closed"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

const time = (missing: string) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time like 1:00 PM.");

export const eventSchema = z
  .object({
    title: z.string().trim().min(1, "Enter a title.").max(120, "Title is too long (120 characters max)."),
    codePrefix: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2,5}$/, "Use 2 to 5 letters, like CDM."),
    description: z.string().trim().max(2000, "Description is too long (2,000 characters max)."),
    venue: z.string().trim().min(1, "Enter the venue.").max(200, "Venue is too long (200 characters max)."),
    date: z
      .string()
      .trim()
      .min(1, "Pick a date.")
      // The round trip catches dates that don't exist, like 2026-02-31.
      .refine((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && toDateInput(fromCebuInputs(d, "12:00")) === d, "Pick a real date."),
    startTime: time("Pick a start time."),
    endTime: time("Pick an end time."),
    capacity: z
      .string()
      .trim()
      .min(1, "Enter the capacity.")
      .regex(/^\d+$/, "Enter a whole number, like 30.")
      .transform(Number)
      .pipe(z.number().min(1, "Capacity must be at least 1.").max(10000, "Capacity can't be more than 10,000.")),
    status: z.enum(EVENT_STATUSES, { error: "Pick a status." }),
  })
  .refine((v) => v.endTime > v.startTime, {
    path: ["endTime"],
    message: "End time must be after the start time.",
    // Run this even when other fields have errors, as long as both times are valid,
    // so every problem shows at once.
    when: (payload) => !payload.issues.some((i) => i.path?.[0] === "startTime" || i.path?.[0] === "endTime"),
  })
  .transform((v) => ({
    ...v,
    startsAt: fromCebuInputs(v.date, v.startTime),
    endsAt: fromCebuInputs(v.date, v.endTime),
  }));

export type EventField =
  | "title"
  | "codePrefix"
  | "description"
  | "venue"
  | "date"
  | "startTime"
  | "endTime"
  | "capacity"
  | "status";

export type EventFormValues = Record<EventField, string>;
