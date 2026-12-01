"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { checkInTicket, type CheckInState } from "../actions";
import type { CheckInCounts } from "../queries";
import { CameraScanner } from "./CameraScanner";
import { LiveCounter } from "./LiveCounter";
import { ui } from "@/shared/ui/classes";
import { ResultCard } from "./ResultCard";
import { UndoCheckInControl } from "./UndoCheckInControl";

/** How long a camera result stays up before the scanner takes the next code. */
const RESULT_HOLD_MS = 2000;
/** A ticket must be out of view this long before the camera reads the same code again. */
const SAME_CODE_MS = 3000;

/**
 * The check-in box. Three ways in, all through the same server action and the same rules:
 * the phone or laptop camera, typing, or a USB/phone QR scanner that "types" the code and
 * presses Enter.
 */
export function CheckInForm({ eventId, initialCounts }: { eventId: string; initialCounts: CheckInCounts }) {
  const [state, formAction, pending] = useActionState<CheckInState, FormData>(
    checkInTicket.bind(null, eventId),
    { seq: 0 },
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [holding, setHolding] = useState(false);
  const lastScan = useRef<{ code: string; at: number } | null>(null);

  useEffect(() => {
    // After each result, get ready for the next person. With the camera on, the scanner waits
    // a moment so the result can be read; without it, the cursor goes back to the code box
    // (not with the camera, so phones don't pop up the keyboard).
    if (state.seq === 0) return;
    if (cameraOn) {
      const t = setTimeout(() => setHolding(false), RESULT_HOLD_MS);
      return () => clearTimeout(t);
    }
    inputRef.current?.focus();
  }, [state.seq, cameraOn]);

  function handleScan(text: string) {
    const code = text.toUpperCase();
    const now = Date.now();
    const last = lastScan.current;
    // Same ticket still in front of the camera: remember we saw it, but don't check it in again.
    // It is read again only after being out of view for SAME_CODE_MS.
    if (last && last.code === code && now - last.at < SAME_CODE_MS) {
      last.at = now;
      return;
    }
    if (pending || holding) return;
    lastScan.current = { code, at: now };
    setHolding(true);
    const data = new FormData();
    data.set("ticketCode", code);
    startTransition(() => formAction(data));
  }

  return (
    <div className="space-y-5">
      <LiveCounter eventId={eventId} initial={initialCounts} fromAction={state.counts} />

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => {
            setCameraOn((on) => !on);
            setHolding(false);
          }}
          aria-pressed={cameraOn}
          className={`w-full ${cameraOn ? ui.btnSecondary : ui.btnPrimary}`}
        >
          {cameraOn ? "Stop camera" : "Scan with camera"}
        </button>
        {cameraOn && <CameraScanner onScan={handleScan} paused={holding || pending} />}
      </div>

      <form action={formAction} className="flex gap-2">
        <label htmlFor="ticketCode" className="sr-only">
          Ticket code
        </label>
        <input
          ref={inputRef}
          id="ticketCode"
          name="ticketCode"
          type="text"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Or type the code"
          className="min-w-0 flex-1 rounded-xl border-2 border-ink/80 bg-white px-3.5 py-3 font-mono text-xl tracking-wider uppercase placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:normal-case focus:outline-2 focus:outline-offset-2 focus:outline-accent-500"
        />
        <button type="submit" disabled={pending} className={`shrink-0 ${ui.btnSecondary}`}>
          {pending ? "Checking…" : "Check in"}
        </button>
      </form>

      {/* key makes the card re-appear even when two scans give the same result */}
      <div aria-live="assertive" key={state.seq}>
        {state.result && (
          <ResultCard
            result={state.result}
            action={
              state.result.kind === "checked_in" || state.result.kind === "already_checked_in" ? (
                <UndoCheckInControl
                  formAction={formAction}
                  pending={pending}
                  ticketCode={state.result.ticketCode}
                  name={state.result.fullName}
                />
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
