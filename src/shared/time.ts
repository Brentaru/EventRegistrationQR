// All dates are shown in Cebu time (Asia/Manila, UTC+8) with 12-hour AM/PM, whatever
// time zone the server or the visitor's phone is set to.
export const CEBU_TIME_ZONE = "Asia/Manila";

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  timeZone: CEBU_TIME_ZONE,
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("en-PH", {
  timeZone: CEBU_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const dateTimeFormat = new Intl.DateTimeFormat("en-PH", {
  timeZone: CEBU_TIME_ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

type DateInput = string | Date;
const toDate = (d: DateInput) => (typeof d === "string" ? new Date(d) : d);

/** "Sat, Dec 12, 2026" */
export function formatDate(d: DateInput): string {
  return dateFormat.format(toDate(d));
}

/** "1:00 PM" */
export function formatTime(d: DateInput): string {
  return timeFormat.format(toDate(d));
}

/** "1:00 PM – 5:00 PM" */
export function formatTimeRange(start: DateInput, end: DateInput): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/** "Nov 29, 2026, 6:44 PM" (used for registered-at and checked-in-at) */
export function formatDateTime(d: DateInput): string {
  return dateTimeFormat.format(toDate(d));
}

// ---------------------------------------------------------------------------
// Form inputs. <input type="date"> and <input type="time"> work with plain "2026-12-12" and
// "13:00" values, with no time zone. These convert between those values and real instants,
// always reading them as Cebu time. Manila has no daylight saving, so +08:00 is always right.
// ---------------------------------------------------------------------------

const inputDateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: CEBU_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const inputTimeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: CEBU_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "2026-12-12": the Cebu date, for <input type="date"> */
export function toDateInput(d: DateInput): string {
  return inputDateFormat.format(toDate(d));
}

/** "13:00": the Cebu time, for <input type="time"> */
export function toTimeInput(d: DateInput): string {
  return inputTimeFormat.format(toDate(d));
}

/** "2026-12-12" + "13:00" read as Cebu time, giving "2026-12-12T13:00:00+08:00" */
export function fromCebuInputs(date: string, time: string): string {
  return `${date}T${time}:00+08:00`;
}

// ---------------------------------------------------------------------------
// CSV export. "2026-11-24 08:30" in Cebu time: Excel and Google Sheets read it as a date and
// time, and it sorts correctly even as plain text.
// ---------------------------------------------------------------------------

/** "2026-11-24 08:30" (Cebu time, 24-hour), or "" when there is no time */
export function formatCsvDateTime(d: DateInput | null): string {
  if (!d) return "";
  return `${toDateInput(d)} ${toTimeInput(d)}`;
}

// ---------------------------------------------------------------------------
// Date tile on event cards: "DEC" over "12", in Cebu time.
// ---------------------------------------------------------------------------

const monthShortFormat = new Intl.DateTimeFormat("en-PH", { timeZone: CEBU_TIME_ZONE, month: "short" });
const dayFormat = new Intl.DateTimeFormat("en-PH", { timeZone: CEBU_TIME_ZONE, day: "numeric" });
const weekdayFormat = new Intl.DateTimeFormat("en-PH", { timeZone: CEBU_TIME_ZONE, weekday: "short" });

/** { month: "DEC", day: "12", weekday: "Sat" } */
export function dateParts(d: DateInput): { month: string; day: string; weekday: string } {
  const date = toDate(d);
  return {
    month: monthShortFormat.format(date).toUpperCase(),
    day: dayFormat.format(date),
    weekday: weekdayFormat.format(date),
  };
}
