"use client";

import { useState } from "react";

type Props = {
  /** The check-in form's own action; the undo posts to it with intent=undo. */
  formAction: (formData: FormData) => void;
  pending: boolean;
  ticketCode: string;
  name: string;
};

/** Two-step Undo on a Checked in result, for a wrong scan or a mistap. */
export function UndoCheckInControl({ formAction, pending, ticketCode, name }: Props) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:border-ink/50"
      >
        Undo check-in
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2" aria-label={`Undo ${name}'s check-in`}>
      <input type="hidden" name="intent" value="undo" />
      <input type="hidden" name="ticketCode" value={ticketCode} />
      <p className="text-sm font-semibold text-ink">Undo {name}&apos;s check-in? The ticket can then be checked in again.</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-ink px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-wait disabled:bg-ink/40"
        >
          {pending ? "Undoing…" : "Yes, undo"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-xl border border-ink/30 bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:bg-canvas"
        >
          Keep it
        </button>
      </div>
    </form>
  );
}
