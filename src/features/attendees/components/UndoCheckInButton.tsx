"use client";

import { useActionState, useState } from "react";
import { undoCheckIn, type UndoState } from "../actions";

/** Two-step Undo for a checked-in row: the first tap asks, the second one undoes it. */
export function UndoCheckInButton({ eventId, ticketCode, name }: { eventId: string; ticketCode: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState<UndoState>(undoCheckIn.bind(null, eventId, ticketCode), {});

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="whitespace-nowrap rounded-xl border border-ink/30 bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:bg-canvas"
      >
        Undo check-in
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2" aria-label={`Undo ${name}'s check-in`}>
      <p className="text-sm font-semibold text-ink">Undo {name}&apos;s check-in?</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="whitespace-nowrap rounded-xl bg-ink px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-wait disabled:bg-ink/40"
        >
          {pending ? "Undoing…" : "Yes, undo"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="whitespace-nowrap rounded-xl border border-ink/30 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-canvas"
        >
          Keep it
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          <span aria-hidden="true">⚠ </span>
          {state.error}
        </p>
      )}
    </form>
  );
}
