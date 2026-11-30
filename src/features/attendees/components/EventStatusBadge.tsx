import type { StaffEvent } from "../queries";

const STYLE = {
  draft: { label: "Draft", className: "bg-gray-100 text-gray-800 ring-gray-500/20" },
  published: { label: "Published", className: "bg-blue-50 text-blue-800 ring-blue-600/20" },
  closed: { label: "Closed", className: "bg-red-50 text-red-800 ring-red-600/20" },
  ended: { label: "Ended", className: "bg-gray-100 text-gray-600 ring-gray-500/20" },
} as const;

/** Draft / Published / Closed, or Ended once a published event is over. */
export function EventStatusBadge({ event, now = new Date() }: { event: Pick<StaffEvent, "status" | "ends_at">; now?: Date }) {
  const key = event.status === "published" && new Date(event.ends_at) <= now ? "ended" : event.status;
  const s = STYLE[key];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${s.className}`}
    >
      {s.label}
    </span>
  );
}
