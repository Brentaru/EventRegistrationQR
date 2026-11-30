"use client";

import { useActionState } from "react";
import { cancelOwnTicket, type CancelState } from "../actions";

/**
 * "Can't make it?" section on the ticket page. Folded away by default so nobody cancels by
 * accident, and it asks for the registration email as the confirmation step.
 */
export function CancelTicketForm({ ticketCode, linkKey }: { ticketCode: string; linkKey: string | undefined }) {
  const [state, formAction, pending] = useActionState<CancelState, FormData>(
    cancelOwnTicket.bind(null, ticketCode, linkKey),
    {},
  );

  return (
    <details className="group border-t border-gray-100 px-5 py-4" open={state.error ? true : undefined}>
      <summary className="cursor-pointer text-sm font-semibold text-gray-700 marker:text-gray-400">
        Can&apos;t make it? Cancel your registration
      </summary>
      <form action={formAction} noValidate className="mt-3 space-y-3">
        <p className="text-sm text-gray-600">
          Your spot goes to someone else and this ticket stops working. Type the email you registered with to confirm.
        </p>
        <div>
          <label htmlFor="cancel-email" className="mb-1 block text-sm font-semibold text-gray-800">
            Email
          </label>
          <input
            id="cancel-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            key={state.value ?? ""}
            defaultValue={state.value ?? ""}
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? "cancel-error" : undefined}
            className={`block w-full rounded-lg border px-3 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-offset-1 ${
              state.error ? "border-red-600 focus:outline-red-600" : "border-gray-300 focus:outline-blue-600"
            }`}
          />
          {state.error && (
            <p id="cancel-error" role="alert" className="mt-1 flex items-start gap-1 text-sm font-medium text-red-700">
              <span aria-hidden="true">⚠</span>
              {state.error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg border-2 border-red-600 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Cancelling…" : "Cancel my registration"}
        </button>
      </form>
    </details>
  );
}
