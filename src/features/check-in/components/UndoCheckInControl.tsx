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
        className="rounded-lg border border-current bg-white/70 px-3 py-1.5 text-sm font-semibold hover:bg-white"
      >
        Undo check-in
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2" aria-label={`Undo ${name}'s check-in`}>
      <input type="hidden" name="intent" value="undo" />
      <input type="hidden" name="ticketCode" value={ticketCode} />
      <p className="text-sm font-semibold">Undo {name}&apos;s check-in? The ticket can then be checked in again.</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-wait disabled:bg-brand-400"
        >
          {pending ? "Undoing…" : "Yes, undo"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
        >
          Keep it
        </button>
      </div>
    </form>
  );
}
