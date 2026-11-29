import { requireStaff } from "../session";
import { signOut } from "../actions";

const ROLE_LABEL = { organizer: "Organizer", door_staff: "Door staff" } as const;

/** Shows who is signed in, with a sign-out button. Used at the top of every staff page. */
export async function StaffBar() {
  const staff = await requireStaff();
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-gray-900 px-4 py-2.5 text-sm text-white">
      <p>
        Signed in as <span className="font-semibold">{staff.name}</span>{" "}
        <span className="text-gray-300">({ROLE_LABEL[staff.role]})</span>
      </p>
      <form action={signOut}>
        <button
          type="submit"
          className="whitespace-nowrap rounded-md px-2 py-1 font-semibold text-white underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-white"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}

export function StaffBarSkeleton() {
  return <div className="h-10 animate-pulse rounded-lg bg-gray-300" aria-hidden="true" />;
}
