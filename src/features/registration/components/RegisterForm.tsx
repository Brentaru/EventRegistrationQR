"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAttendee, type RegisterState } from "../actions";
import type { RegistrationField } from "../schema";
import { ui } from "@/shared/ui/classes";
import { ArrowRightIcon } from "@/shared/ui/icons";

type FieldProps = {
  name: RegistrationField;
  label: string;
  hint?: string;
  type: "text" | "email" | "tel";
  autoComplete: string;
  inputMode?: "text" | "email" | "tel";
  placeholder?: string;
  state: RegisterState;
};

function Field({ name, label, hint, type, autoComplete, inputMode, placeholder, state }: FieldProps) {
  const error = state.fieldErrors?.[name];
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div>
      <label htmlFor={name} className={ui.label}>
        {label}
      </label>
      {hint && (
        <p id={hintId} className={ui.hint}>
          {hint}
        </p>
      )}
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        // key resets the input to what was submitted each time the server answers
        key={state.values?.[name] ?? ""}
        defaultValue={state.values?.[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={error ? ui.inputError : ui.input}
      />
      {error && (
        <p id={errorId} className="mt-1 flex items-start gap-1 text-sm font-medium text-red-700">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * waitlist: the event is already full when the page loads. The form also switches to waitlist
 * mode on its own if the last spot goes while someone is typing ("just filled up").
 */
export function RegisterForm({ eventId, waitlist = false }: { eventId: string; waitlist?: boolean }) {
  const [state, formAction, pending] = useActionState(registerAttendee.bind(null, eventId), {});
  const joining = waitlist || state.offerWaitlist === true;

  return (
    // noValidate: show our own clear messages next to each field instead of the browser's pop-ups.
    <form action={formAction} noValidate className="space-y-5">
      {joining && <input type="hidden" name="joinWaitlist" value="1" />}

      {state.message && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <p className="font-semibold">{state.message}</p>
          {state.showLookupLink && (
            <p className="mt-1">
              <Link href="/tickets/lookup" className="font-semibold underline">
                Find your ticket
              </Link>{" "}
              with your ticket code and email.
            </p>
          )}
        </div>
      )}

      <Field
        name="fullName"
        label="Full name"
        type="text"
        autoComplete="name"
        placeholder="Juan Dela Cruz"
        state={state}
      />
      <Field
        name="email"
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="juan@example.com"
        state={state}
      />
      <Field
        name="mobile"
        label="Mobile number"
        hint="11 digits, starting with 09"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="09171234567"
        state={state}
      />

      <button
        type="submit"
        disabled={pending}
        className={`w-full ${ui.btnPrimary}`}
      >
        {pending ? (joining ? "Joining…" : "Registering…") : joining ? "Join the waitlist" : "Register and get my ticket"}
        {!pending && <ArrowRightIcon />}
      </button>
      {joining && (
        <p className="text-center text-sm text-slate-600">
          You won&apos;t have a spot yet. You&apos;ll get a ticket code now, and the QR code appears on your ticket page if
          staff move you up.
        </p>
      )}
    </form>
  );
}
