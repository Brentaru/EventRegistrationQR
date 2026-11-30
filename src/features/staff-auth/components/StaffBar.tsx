import { requireStaff } from "../session";
import { signOut } from "../actions";

const ROLE_LABEL = { organizer: "Organizer", door_staff: "Door staff" } as const;

/** Shows who is signed in, with a sign-out button. Used at the top of every staff page. */
export async function StaffBar() {
  const staff = await requireStaff();
  const initials = staff.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-800 px-4 py-3 text-sm text-white shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-500 font-display text-sm font-bold text-ink"
          aria-hidden="true"
        >
          {initials}
        </span>
        <p className="min-w-0">
          <span className="sr-only">Signed in as </span>
          <span className="block truncate font-semibold">{staff.name}</span>
          <span className="block text-xs text-brand-200">{ROLE_LABEL[staff.role]}</span>
        </p>
      </div>
      <form action={signOut}>
        <button
          type="submit"
          className="whitespace-nowrap rounded-lg border border-white/25 px-3 py-1.5 font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

export function StaffBarSkeleton() {
  return <div className="h-[3.75rem] animate-pulse rounded-2xl bg-brand-800/80" aria-hidden="true" />;
}
