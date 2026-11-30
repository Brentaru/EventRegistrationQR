import { requireStaff } from "../session";
import { signOut } from "../actions";

const ROLE_LABEL = { organizer: "Organizer", door_staff: "Door staff" } as const;

/** Shows who is signed in, with a sign-out button. Used at the top of every staff page. */
export async function StaffBar() {
  const staff = await requireStaff();
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-2.5 text-sm">
      <p className="min-w-0 truncate">
        <span className="text-ink/60"><span className="max-sm:sr-only">Signed in as </span></span>
        <span className="font-semibold">{staff.name}</span>{" "}
        <span className="text-ink/60">({ROLE_LABEL[staff.role]})</span>
      </p>
      <form action={signOut}>
        <button
          type="submit"
          className="whitespace-nowrap font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

export function StaffBarSkeleton() {
  return <div className="h-11 animate-pulse rounded-2xl bg-white" aria-hidden="true" />;
}
