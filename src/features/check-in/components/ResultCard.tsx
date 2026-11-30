import { formatDateTime } from "@/shared/time";
import type { CheckInResult } from "../actions";

// Every result has a big icon + a headline in words + a colour, so it never relies on colour
// alone (the brief requires text and colour).
// band: the solid strip with the headline, readable from arm's length. box: the body below it.
type Look = { band: string; box: string; icon: string; headline: string };

const GREEN: Look = {
  band: "bg-emerald-600 text-white",
  box: "border-emerald-600 bg-emerald-50 text-emerald-950",
  icon: "✓",
  headline: "Checked in",
};
const YELLOW: Look = {
  band: "bg-amber-400 text-amber-950",
  box: "border-amber-400 bg-amber-50 text-amber-950",
  icon: "!",
  headline: "Already checked in",
};
const RED = (headline: string): Look => ({
  band: "bg-red-600 text-white",
  box: "border-red-600 bg-red-50 text-red-950",
  icon: "✕",
  headline,
});
const UNDONE: Look = {
  band: "bg-brand-600 text-white",
  box: "border-brand-600 bg-brand-50 text-brand-950",
  icon: "↺",
  headline: "Check-in undone",
};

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
          <p className="text-2xl font-bold">{result.fullName}</p>
          <p className="font-mono">{result.ticketCode}</p>
        </>
      );
      break;
    case "already_checked_in":
      look = YELLOW;
      body = (
        <>
          <p className="text-2xl font-bold">{result.fullName}</p>
          <p className="font-mono">{result.ticketCode}</p>
          <p className="mt-1 font-semibold">First checked in: {formatDateTime(result.at)}</p>
        </>
      );
      break;
    case "invalid":
      look = RED("Invalid ticket");
      body = (
        <>
          <p className="font-mono">{result.typed}</p>
          <p className="mt-1">This code doesn&apos;t exist or is for a different event. Do not let them in.</p>
        </>
      );
      break;
    case "waitlisted":
      look = RED("On waitlist — not confirmed");
      body = (
        <>
          <p className="font-mono">{result.ticketCode}</p>
          <p className="mt-1">This person is on the waitlist and has no confirmed spot. Do not let them in.</p>
        </>
      );
      break;
    case "cancelled":
      look = RED("Cancelled");
      body = (
        <>
          <p className="font-mono">{result.ticketCode}</p>
          <p className="mt-1">This registration was cancelled, so the ticket is no longer valid. Do not let them in.</p>
        </>
      );
      break;
    case "not_event_day":
      look = RED("Not the event day");
      body = (
        <>
          <p className="font-mono">{result.ticketCode}</p>
          <p className="mt-1">This ticket is valid, but check-in only opens on the day of the event.</p>
        </>
      );
      break;
    case "undone":
      look = UNDONE;
      body = (
        <>
          <p className="text-2xl font-bold">{result.fullName}</p>
          <p className="font-mono">{result.ticketCode}</p>
          <p className="mt-1">Back to &ldquo;Not checked in&rdquo;. The ticket can be checked in again. This undo is recorded.</p>
        </>
      );
      break;
    case "undo_failed":
      look = RED("Could not undo");
      body = (
        <>
          <p className="font-mono">{result.ticketCode}</p>
          <p className="mt-1">This ticket isn&apos;t checked in for this event, so there is nothing to undo.</p>
        </>
      );
      break;
    case "error":
      look = RED("Could not check in");
      body = <p>Something went wrong. Please try again.</p>;
      break;
  }

  return (
    <div className={`overflow-hidden rounded-2xl border-2 shadow-sm ${look.box}`}>
      <div className={`flex items-center gap-3 px-5 py-3 ${look.band}`}>
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/25 text-2xl font-bold"
        >
          {look.icon}
        </span>
        <p className="font-display text-xl font-bold uppercase tracking-wide">{look.headline}</p>
      </div>
      <div className="min-w-0 px-5 py-4">
        {body}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
