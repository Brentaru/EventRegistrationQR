// Shared Tailwind class sets: white cards with soft 12–16px corners on the paper background,
// thin ink borders, no heavy shadows. Plain strings (no component library): slices keep their
// own markup and reuse the look.

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500";

export const ui = {
  /** Main action: Register, Find my ticket, Save, Check in. Orange with ink text. */
  btnPrimary: `inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-base font-bold text-ink transition-colors hover:bg-accent-400 disabled:cursor-wait disabled:bg-accent-200 ${focus}`,
  /** Second choice next to a primary button: ink outline. */
  btnSecondary: `inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-white px-5 py-2.5 text-base font-bold text-ink transition-colors hover:bg-ink hover:text-canvas ${focus}`,
  /** Small outline button for lists and toolbars. */
  btnSmall: `inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-ink/50 ${focus}`,
  /** A real disabled button (Full, Registration closed). */
  btnDisabled:
    "block w-full cursor-not-allowed rounded-xl bg-ink/[0.06] px-5 py-3 text-center text-base font-bold text-ink/40",
  /** Destructive outline (Cancel my registration). */
  btnDanger:
    "inline-flex items-center justify-center rounded-xl border-2 border-red-700 bg-white px-5 py-2.5 font-bold text-red-700 transition-colors hover:bg-red-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-wait disabled:opacity-60",
  /** Text inputs; use inputError when the field has an error. */
  input:
    "block w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink/35 focus:border-ink/60 focus:outline-2 focus:outline-offset-0 focus:outline-accent-500/40",
  inputError:
    "block w-full rounded-xl border-2 border-red-700 bg-white px-3.5 py-2 text-base text-ink placeholder:text-ink/35 focus:outline-2 focus:outline-offset-0 focus:outline-red-700/30",
  label: "mb-1 block text-sm font-semibold text-ink",
  hint: "mb-1.5 text-sm text-ink/60",
  /** A white card on the paper background. */
  card: "rounded-2xl border border-ink/10 bg-white",
  /** Text link inside content. */
  link: "font-semibold text-brand-700 underline decoration-brand-700/30 underline-offset-2 hover:decoration-brand-700",
  /** "← All events" style back link. */
  backLink: "mb-5 inline-block text-sm font-semibold text-ink/70 hover:text-ink",
  /** Page title. */
  pageTitle: "text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl",
  /** Small label above a value (Date, Venue, Ticket code). */
  fieldLabel: "text-xs font-semibold uppercase tracking-[0.08em] text-ink/50",
} as const;
