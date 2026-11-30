// Shared Tailwind class sets, so every slice's buttons, inputs and cards look the same.
// Plain strings (no component library): slices keep their own markup and just reuse the look.

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export const ui = {
  /** Main action: Register, Find my ticket, Save, Check in. */
  btnPrimary: `inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-base font-semibold text-white shadow-sm shadow-brand-900/10 transition hover:bg-brand-700 active:translate-y-px disabled:cursor-wait disabled:bg-brand-400 ${focus}`,
  /** Second choice next to a primary button. */
  btnSecondary: `inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brand-600 bg-white px-5 py-2.5 text-base font-semibold text-brand-700 transition hover:bg-brand-50 ${focus}`,
  /** Small outline button for lists and toolbars. */
  btnSmall: `inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 ${focus}`,
  /** A real disabled button (Full, Registration closed). */
  btnDisabled: "block w-full cursor-not-allowed rounded-xl bg-slate-200 px-5 py-3 text-center text-base font-semibold text-slate-500",
  /** Destructive outline (Cancel my registration). */
  btnDanger: "inline-flex items-center justify-center rounded-xl border-2 border-red-600 bg-white px-5 py-2.5 font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-wait disabled:opacity-60",
  /** Text inputs; add inputError when the field has an error. */
  input: "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-ink shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-2 focus:outline-offset-0 focus:outline-brand-500/30",
  inputError: "block w-full rounded-xl border border-red-600 bg-white px-3.5 py-2.5 text-base text-ink shadow-sm placeholder:text-slate-400 focus:outline-2 focus:outline-offset-0 focus:outline-red-600/30",
  label: "mb-1 block text-sm font-semibold text-slate-800",
  hint: "mb-1.5 text-sm text-slate-500",
  /** White surface on the canvas background. */
  card: "rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5",
  /** Text link inside content. */
  link: "font-semibold text-brand-700 underline-offset-2 hover:underline",
  /** "← All events" style back link. */
  backLink: "mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline",
  /** Small uppercase label above a heading. */
  eyebrow: "text-xs font-bold uppercase tracking-[0.12em] text-accent-700",
} as const;
