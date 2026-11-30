import { formatDateTime } from "@/shared/time";
import type { CheckInResult } from "../actions";

// Every result has an icon + a headline in words + a colour, so it never relies on colour
// alone (the brief requires text and colour). The coloured circle and headline are what door
// staff read at a glance; the details sit below in plain text.
type Look = { border: string; circle: string; title: string; icon: string; headline: string };

const GREEN: Look = {
  border: "border-emerald-200",
  circle: "bg-emerald-600 text-white",
  title: "text-emerald-700",
  icon: "✓",
  headline: "Checked in",
};
const YELLOW: Look = {
  border: "border-amber-300",
  circle: "bg-amber-400 text-amber-950",
  title: "text-amber-800",
  icon: "!",
  headline: "Already checked in",
};
const RED = (headline: string): Look => ({
  border: "border-red-200",
  circle: "bg-red-600 text-white",
  title: "text-red-700",
  icon: "✕",
  headline,
});
const UNDONE: Look = {
  border: "border-brand-200",
  circle: "bg-brand-600 text-white",
  title: "text-brand-700",
  icon: "↺",
  headline: "Check-in undone",
};

const NAME = "text-lg font-bold leading-snug text-ink";
const CODE = "font-mono text-sm text-ink/55";
const NOTE = "mt-2 text-sm leading-relaxed text-ink/75";

/** `action`: an optional control under the result (the Undo button on Checked in results). */
export function ResultCard({ result, action }: { result: CheckInResult; action?: React.ReactNode }) {
  if (result.kind === "empty") {
    return <p className="text-sm font-medium text-red-700">⚠ Enter or scan a ticket code.</p>;
  }

  let look: Look;
  let body: React.ReactNode;

  switch (result.kind) {
    case "checked_in":
      look = GREEN;
      body = (
        <>
          <p className={NAME}>{result.fullName}</p>
          <p className={CODE}>{result.ticketCode}</p>
        </>
      );
      break;
    case "already_checked_in":
      look = YELLOW;
      body = (
        <>
          <p className={NAME}>{result.fullName}</p>
          <p className={CODE}>{result.ticketCode}</p>
          <p className="mt-2 text-sm font-semibold text-amber-900">First checked in {formatDateTime(result.at)}</p>
        </>
      );
      break;
    case "invalid":
      look = RED("Invalid ticket");
      body = (
        <>
          <p className={CODE}>{result.typed}</p>
          <p className={NOTE}>This code doesn&apos;t exist or is for a different event. Do not let them in.</p>
        </>
      );
      break;
    case "waitlisted":
      look = RED("On waitlist — not confirmed");
      body = (
        <>
          <p className={CODE}>{result.ticketCode}</p>
          <p className={NOTE}>This person is on the waitlist and has no confirmed spot. Do not let them in.</p>
        </>
      );
      break;
    case "cancelled":
      look = RED("Cancelled");
      body = (
        <>
          <p className={CODE}>{result.ticketCode}</p>
          <p className={NOTE}>This registration was cancelled, so the ticket is no longer valid. Do not let them in.</p>
        </>
      );
      break;
    case "not_event_day":
      look = RED("Not the event day");
      body = (
        <>
          <p className={CODE}>{result.ticketCode}</p>
          <p className={NOTE}>This ticket is valid, but check-in only opens on the day of the event.</p>
        </>
      );
      break;
    case "undone":
      look = UNDONE;
      body = (
        <>
          <p className={NAME}>{result.fullName}</p>
          <p className={CODE}>{result.ticketCode}</p>
          <p className={NOTE}>Back to &ldquo;Not checked in&rdquo;. The ticket can be checked in again. This undo is recorded.</p>
        </>
      );
      break;
    case "undo_failed":
      look = RED("Could not undo");
      body = (
        <>
          <p className={CODE}>{result.ticketCode}</p>
          <p className={NOTE}>This ticket isn&apos;t checked in for this event, so there is nothing to undo.</p>
        </>
      );
      break;
    case "error":
      look = RED("Could not check in");
      body = <p className={NOTE}>Something went wrong. Please try again.</p>;
      break;
  }

  return (
    <div className={`flex gap-4 rounded-2xl border bg-white p-4 sm:p-5 ${look.border}`}>
      <span
        aria-hidden="true"
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl font-extrabold ${look.circle}`}
      >
        {look.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-xl font-extrabold leading-tight tracking-tight ${look.title}`}>{look.headline}</p>
        <div className="mt-1">{body}</div>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
