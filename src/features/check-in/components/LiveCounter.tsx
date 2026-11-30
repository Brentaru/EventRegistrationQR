"use client";

import { useEffect, useState } from "react";
import { refreshCheckInCounts } from "../actions";
import type { CheckInCounts } from "../queries";

const REFRESH_MS = 10_000;

/**
 * "18 / 25 checked in". Updates straight away from each check-in or undo on this phone
 * (fromAction), and every 10 seconds from the server so check-ins on other phones show up too.
 * Whichever number was counted last wins.
 */
export function LiveCounter({ eventId, initial, fromAction }: {
  eventId: string;
  initial: CheckInCounts;
  fromAction?: CheckInCounts;
}) {
  const [polled, setPolled] = useState(initial);

  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      if (document.visibilityState !== "visible") return; // no requests from a phone in a pocket
      try {
        const fresh = await refreshCheckInCounts(eventId);
        if (fresh && !stopped) setPolled(fresh);
      } catch {
        // Offline for a moment: keep the last number and try again on the next tick.
      }
    };
    const timer = setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [eventId]);

  const counts = fromAction && fromAction.at > polled.at ? fromAction : polled;
  const pct = counts.expected > 0 ? Math.round((counts.checkedIn / counts.expected) * 100) : 0;

  return (
    <div className="rounded-xl bg-canvas px-4 py-3">
      <p className="font-display text-3xl font-bold tabular-nums text-ink">
        {counts.checkedIn} <span className="text-xl font-semibold text-slate-400">/ {counts.expected}</span>{" "}
        <span className="font-sans text-base font-semibold text-slate-600">checked in</span>
      </p>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-label="Checked in"
        aria-valuemin={0}
        aria-valuemax={counts.expected}
        aria-valuenow={counts.checkedIn}
      >
        <div className="h-full rounded-full bg-emerald-600 transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
