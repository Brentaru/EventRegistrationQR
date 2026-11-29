"use client";

import { useActionState } from "react";
import { lookupTicket, type LookupState } from "../actions";
import type { LookupField } from "../schema";

type FieldProps = {
  name: LookupField;
  label: string;
  hint: string;
  placeholder: string;
  autoComplete: string;
  autoCapitalize?: string;
  state: LookupState;
};

function Field({ name, label, hint, placeholder, autoComplete, autoCapitalize, state }: FieldProps) {
  const error = state.fieldErrors?.[name];
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-semibold text-gray-800">
        {label}
      </label>
      <p id={`${name}-hint`} className="mb-1 text-sm text-gray-600">
        {hint}
      </p>
      <input
        id={name}
        name={name}
        type="text"
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        spellCheck={false}
        placeholder={placeholder}
        key={state.values?.[name] ?? ""}
        defaultValue={state.values?.[name] ?? ""}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${name}-hint${error ? ` ${name}-error` : ""}`}
        className={`block w-full rounded-lg border px-3 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-offset-1 ${
          error ? "border-red-600 focus:outline-red-600" : "border-gray-300 focus:outline-blue-600"
        }`}
      />
      {error && (
        <p id={`${name}-error`} className="mt-1 flex items-start gap-1 text-sm font-medium text-red-700">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}

export function LookupForm() {
  const [state, formAction, pending] = useActionState(lookupTicket, {});

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.notFound && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p className="font-semibold">Ticket not found</p>
          <p className="mt-0.5">Check your ticket code and email or mobile number, then try again.</p>
        </div>
      )}

      <Field
        name="ticketCode"
        label="Ticket code"
        hint="On your ticket, like CDM-7K3P9Q"
        placeholder="CDM-7K3P9Q"
        autoComplete="off"
        autoCapitalize="characters"
        state={state}
      />
      <Field
        name="contact"
        label="Email or mobile number"
        hint="The one you used when you registered"
        placeholder="juan@example.com or 09171234567"
        autoComplete="email"
        autoCapitalize="none"
        state={state}
      />

      <button
        type="submit"
        disabled={pending}
        className="block w-full rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:bg-blue-400"
      >
        {pending ? "Searching…" : "Find my ticket"}
      </button>
    </form>
  );
}
