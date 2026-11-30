import type { StaffEvent } from "@/features/attendees/queries";

export type EventPhase = "upcoming" | "in_progress" | "ended";

export function eventPhase(event: Pick<StaffEvent, "starts_at" | "ends_at">, now: Date): EventPhase {
  if (now < new Date(event.starts_at)) return "upcoming";
  if (now < new Date(event.ends_at)) return "in_progress";
  return "ended";
}

/**
 * Every number on a dashboard card, from the event_summaries counts.
 * - confirmed: Confirmed + Checked in, the same "registered" number the attendee list and the
 *   capacity rule use (a checked-in person was confirmed first).
 * - noShows: confirmed but not checked in. Only meaningful once the event has started, so it is
 *   null before that.
 */
export function dashboardCounts(event: StaffEvent, now: Date) {
  const phase = eventPhase(event, now);
  return {
    phase,
    capacity: event.capacity,
    confirmed: event.taken,
    spotsLeft: Math.max(event.capacity - event.taken, 0),
    checkedIn: event.checked_in,
    waitlisted: event.waitlisted,
    cancelled: event.cancelled,
    noShows: phase === "upcoming" ? null : event.taken - event.checked_in,
  };
}
