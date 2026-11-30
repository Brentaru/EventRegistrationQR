"use client";

import { useActionState, useEffect, useRef } from "react";
import { checkInTicket, type CheckInState } from "../actions";
import type { CheckInCounts } from "../queries";
import { LiveCounter } from "./LiveCounter";
import { ResultCard } from "./ResultCard";
import { UndoCheckInControl } from "./UndoCheckInControl";

/**
 * The code box. Works with typing, and with a USB or phone QR scanner that "types" the code
 * and presses Enter. After each result the box clears and gets focus back, ready for the next
 * person.
 */
export function CheckInForm({ eventId, initialCounts }: { eventId: string; initialCounts: CheckInCounts }) {
  const [state, formAction, pending] = useActionState<CheckInState, FormData>(
    checkInTicket.bind(null, eventId),
    { seq: 0 },
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // React resets the form after the action finishes; put the cursor back for the next scan.
    inputRef.current?.focus();
  }, [state.seq]);

  return (
    <div className="space-y-5">
      <LiveCounter eventId={eventId} initial={initialCounts} fromAction={state.counts} />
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
          placeholder="Scan or type code"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-3 font-mono text-lg uppercase shadow-sm placeholder:font-sans placeholder:normal-case focus:outline-2 focus:outline-offset-1 focus:outline-blue-600"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-gray-900 px-5 py-3 text-base font-semibold text-white hover:bg-gray-800 disabled:cursor-wait disabled:bg-gray-500"
        >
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
