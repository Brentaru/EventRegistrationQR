import type { Availability } from "../availability";

// A word plus a colour, never colour alone, so the state is clear to everyone.
const STYLES = {
  open: "border-emerald-700 text-emerald-800",
  full: "border-red-700 bg-red-700 text-white",
  ended: "border-ink/30 text-ink/50",
} as const;

const LABELS = { open: "Open", full: "Full", ended: "Ended" } as const;

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${STYLES[availability.state]}`}
    >
      {LABELS[availability.state]}
    </span>
  );
}
