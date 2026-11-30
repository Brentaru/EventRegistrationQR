import { dateParts } from "@/shared/time";

/** Month, day and weekday stacked in a soft tile, at the left of event cards (Cebu time). */
export function DateBlock({ date, muted = false, size = "md" }: { date: string; muted?: boolean; size?: "md" | "lg" }) {
  const { month, day, weekday } = dateParts(date);
  return (
    <p
      aria-hidden="true"
      className={`flex shrink-0 flex-col items-center justify-center self-start rounded-xl bg-canvas text-center leading-none ${
        size === "lg" ? "w-20 py-3" : "w-16 py-2.5"
      } ${muted ? "text-ink/45" : "text-ink"}`}
    >
      <span className={`text-xs font-bold uppercase tracking-wide ${muted ? "" : "text-accent-700"}`}>{month}</span>
      <span className={`mt-1 font-extrabold tracking-tight ${size === "lg" ? "text-4xl" : "text-3xl"}`}>{day}</span>
      <span className="mt-1 text-xs font-medium text-ink/50">{weekday}</span>
    </p>
  );
}
