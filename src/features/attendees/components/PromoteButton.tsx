"use client";

import { useActionState, useState } from "react";
import { promoteNext, type PromoteState } from "../actions";

/** Two-step Promote: the first tap names who will be moved up, the second one does it. */
export function PromoteButton({ eventId, name }: { eventId: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState<PromoteState>(promoteNext.bind(null, eventId), {});

  return (
    <div className="space-y-2">
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          Promote {name}
        </button>
      ) : (
        <form action={formAction} className="space-y-2" aria-label={`Promote ${name}`}>
          <p className="text-sm font-semibold text-slate-900">
            Give {name} the free spot? Their ticket will check in at the door.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-wait disabled:bg-brand-400"
            >
              {pending ? "Promoting…" : "Yes, promote"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              Not now
            </button>
          </div>
        </form>
      )}
      {state.error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          <span aria-hidden="true">⚠ </span>
          {state.error}
        </p>
      )}
    </div>
  );
}
