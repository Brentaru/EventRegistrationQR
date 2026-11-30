"use client";

import { useActionState, useState } from "react";
import { cancelRegistration, type StaffCancelState } from "../actions";

/** Two-step Cancel: the first tap asks "Are you sure?", the second one cancels. */
export function CancelRegistrationButton({ eventId, ticketCode, name }: { eventId: string; ticketCode: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState<StaffCancelState>(
    cancelRegistration.bind(null, eventId, ticketCode),
    {},
  );

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
      >
        Cancel registration
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2" aria-label={`Cancel ${name}'s registration`}>
      <p className="text-sm font-semibold text-slate-900">Cancel {name}&apos;s registration?</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="whitespace-nowrap rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-wait disabled:bg-red-400"
        >
          {pending ? "Cancelling…" : "Yes, cancel"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-slate-50"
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
