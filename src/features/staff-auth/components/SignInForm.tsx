"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "../actions";

export function SignInForm() {
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signIn, {});
  const usernameError = state.fieldErrors?.username;
  const passwordError = state.fieldErrors?.password;

  const inputClass = (hasError: boolean) =>
    `block w-full rounded-lg border px-3 py-2.5 text-base shadow-sm focus:outline-2 focus:outline-offset-1 ${
      hasError ? "border-red-600 focus:outline-red-600" : "border-gray-300 focus:outline-blue-600"
    }`;

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.message && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="username" className="mb-1 block text-sm font-semibold text-gray-800">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          key={state.username ?? ""}
          defaultValue={state.username ?? ""}
          aria-invalid={usernameError ? true : undefined}
          aria-describedby={usernameError ? "username-error" : undefined}
          className={inputClass(!!usernameError)}
        />
        {usernameError && (
          <p id="username-error" className="mt-1 text-sm font-medium text-red-700">
            ⚠ {usernameError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-semibold text-gray-800">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={passwordError ? true : undefined}
          aria-describedby={passwordError ? "password-error" : undefined}
          className={inputClass(!!passwordError)}
        />
        {passwordError && (
          <p id="password-error" className="mt-1 text-sm font-medium text-red-700">
            ⚠ {passwordError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="block w-full rounded-lg bg-gray-900 px-4 py-3 text-base font-semibold text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 disabled:cursor-wait disabled:bg-gray-500"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
