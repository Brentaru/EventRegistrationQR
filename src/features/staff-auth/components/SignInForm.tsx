"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "../actions";
import { ui } from "@/shared/ui/classes";

export function SignInForm() {
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signIn, {});
  const usernameError = state.fieldErrors?.username;
  const passwordError = state.fieldErrors?.password;

  const inputClass = (hasError: boolean) => (hasError ? ui.inputError : ui.input);

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.message && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-900">
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="username" className={ui.label}>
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
        <label htmlFor="password" className={ui.label}>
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
        className={`w-full ${ui.btnPrimary}`}
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
