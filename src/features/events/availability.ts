import type { EventSummary } from "./queries";

// Whether an event can take registrations. This decides what the screen shows; the database
// function register_attendee checks the same rules again when someone actually registers.

export type Availability =
  | { state: "open"; spotsLeft: number }
  | { state: "full"; spotsLeft: 0 }
  | { state: "ended"; spotsLeft: number };

export function getAvailability(event: EventSummary, now: Date = new Date()): Availability {
  const spotsLeft = Math.max(event.capacity - event.taken, 0);
  if (new Date(event.ends_at) <= now) return { state: "ended", spotsLeft };
  if (spotsLeft === 0) return { state: "full", spotsLeft: 0 };
  return { state: "open", spotsLeft };
}

/** "12 of 30 spots left" */
export function spotsLabel(event: EventSummary, availability: Availability): string {
  const n = availability.spotsLeft;
  return `${n} of ${event.capacity} ${event.capacity === 1 ? "spot" : "spots"} left`;
}

/** "2 people on the waitlist", or null when nobody is waiting. */
export function waitlistLabel(event: EventSummary): string | null {
  if (event.waitlisted === 0) return null;
  return `${event.waitlisted} ${event.waitlisted === 1 ? "person" : "people"} on the waitlist`;
}
