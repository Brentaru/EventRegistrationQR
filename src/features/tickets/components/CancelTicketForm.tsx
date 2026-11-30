"use client";

import { useActionState } from "react";
import { cancelOwnTicket, type CancelState } from "../actions";
import { ui } from "@/shared/ui/classes";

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
    <details className="group border-t border-ink/15 px-6 py-4" open={state.error ? true : undefined}>
      <summary className="cursor-pointer text-sm font-semibold text-ink/80 marker:text-ink/40">
        Can&apos;t make it? Cancel your registration
      </summary>
      <form action={formAction} noValidate className="mt-3 space-y-3">
        <p className="text-sm text-ink/70">
          Your spot goes to someone else and this ticket stops working. Type the email you registered with to confirm.
        </p>
        <div>
          <label htmlFor="cancel-email" className={ui.label}>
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
            className={state.error ? ui.inputError : ui.input}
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
          className={`w-full ${ui.btnDanger}`}
        >
          {pending ? "Cancelling…" : "Cancel my registration"}
        </button>
      </form>
    </details>
  );
}
