import type { Availability } from "../availability";

// A word plus a colour, never colour alone, so the state is clear to everyone.
const STYLES = {
  open: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  full: "bg-red-50 text-red-800 ring-red-600/20",
  ended: "bg-gray-100 text-gray-700 ring-gray-500/20",
} as const;

const LABELS = { open: "Open", full: "Full", ended: "Ended" } as const;

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STYLES[availability.state]}`}
    >
      {LABELS[availability.state]}
    </span>
  );
}
