import { dateParts } from "@/shared/time";

/** The calendar-page tile on event cards: month in orange, big day number, weekday. */
export function DateTile({ date, muted = false }: { date: string; muted?: boolean }) {
  const { month, day, weekday } = dateParts(date);
  return (
    <div
      className={`flex w-16 shrink-0 flex-col self-start items-center overflow-hidden rounded-xl border text-center ${
        muted ? "border-slate-200 bg-slate-50" : "border-brand-100 bg-brand-50"
      }`}
      aria-hidden="true"
    >
      <span
        className={`w-full py-0.5 text-[0.7rem] font-bold tracking-widest text-white ${muted ? "bg-slate-500" : "bg-accent-700"}`}
      >
        {month}
      </span>
      <span className={`font-display text-2xl font-bold leading-tight ${muted ? "text-slate-500" : "text-brand-700"}`}>
        {day}
      </span>
      <span className={`pb-1 text-[0.7rem] font-semibold ${muted ? "text-slate-400" : "text-brand-500"}`}>{weekday}</span>
    </div>
  );
}
