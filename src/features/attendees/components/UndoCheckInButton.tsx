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
        className="whitespace-nowrap rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-semibold text-gray-800 hover:bg-gray-50"
      >
        Undo check-in
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2" aria-label={`Undo ${name}'s check-in`}>
      <p className="text-sm font-semibold text-gray-900">Undo {name}&apos;s check-in?</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-wait disabled:bg-gray-500"
        >
          {pending ? "Undoing…" : "Yes, undo"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="whitespace-nowrap rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-gray-50"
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
