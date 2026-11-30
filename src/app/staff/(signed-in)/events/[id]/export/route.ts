import { notFound } from "next/navigation";
import { requireStaff } from "@/features/staff-auth/session";
import { getStaffEvent, listRegistrations } from "@/features/attendees/queries";
import { attendeesCsv, csvFileName } from "@/features/dashboard/csv";

// GET /staff/events/[id]/export: the attendee list of one event as a CSV download.
// Staff only: the file has emails and mobile numbers. proxy.ts checks the cookie first, and
// requireStaff() confirms the account (signed-out visitors go to the sign-in page).
export async function GET(_request: Request, ctx: RouteContext<"/staff/events/[id]/export">) {
  await requireStaff();
  const { id } = await ctx.params;
  const event = await getStaffEvent(id);
  if (!event) notFound();

  const csv = attendeesCsv(await listRegistrations(event.id));
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${csvFileName(event.title)}"`,
      // Personal data: never keep a copy in a browser or proxy cache.
      "Cache-Control": "no-store",
    },
  });
}
