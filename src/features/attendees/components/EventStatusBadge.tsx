import type { StaffEvent } from "../queries";

const STYLE = {
  draft: { label: "Draft", className: "bg-ink/5 text-ink ring-ink/30" },
  published: { label: "Published", className: "bg-brand-50 text-brand-800 ring-brand-600/20" },
  closed: { label: "Closed", className: "bg-red-50 text-red-800 ring-red-600/20" },
  ended: { label: "Ended", className: "bg-ink/5 text-ink/70 ring-ink/30" },
} as const;

/** Draft / Published / Closed, or Ended once a published event is over. */
export function EventStatusBadge({ event, now = new Date() }: { event: Pick<StaffEvent, "status" | "ends_at">; now?: Date }) {
  const key = event.status === "published" && new Date(event.ends_at) <= now ? "ended" : event.status;
  const s = STYLE[key];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-sm px-1.5 py-px font-display text-sm font-bold uppercase tracking-wider ring-1 ring-inset ${s.className}`}
    >
      {s.label}
    </span>
  );
}
