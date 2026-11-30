import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { listStaffEvents } from "@/features/attendees/queries";
import { formatDate, formatTimeRange } from "@/shared/time";
import { dashboardCounts, eventPhase, type EventPhase } from "../counts";

const PHASE: Record<EventPhase, { label: string; className: string }> = {
  upcoming: { label: "Upcoming", className: "bg-brand-50 text-brand-800 ring-brand-600/20" },
  in_progress: { label: "Happening now", className: "bg-emerald-50 text-emerald-800 ring-emerald-600/20" },
  ended: { label: "Ended", className: "bg-slate-100 text-slate-600 ring-slate-500/20" },
};

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}

function Count({ label, value, hint, tone = "text-ink" }: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl bg-canvas px-3 py-2.5">
      <dt className="text-xs font-medium text-slate-600">{label}</dt>
      <dd className={`font-display text-2xl font-bold ${tone}`}>{value}</dd>
      {hint && <dd className="text-xs text-slate-500">{hint}</dd>}
    </div>
  );
}

export async function Dashboard({ showAll }: { showAll: boolean }) {
  await requireStaff(); // the real access check for this page
  const now = new Date();
  const all = await listStaffEvents();
  const events = showAll ? all : all.filter((e) => eventPhase(e, now) !== "ended");
  const endedCount = all.length - all.filter((e) => eventPhase(e, now) !== "ended").length;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-bold">Dashboard</h1>
          <p className="text-slate-600">
            {showAll ? "Every event, soonest first." : "Upcoming and current events, soonest first."} Counts are live
            when the page loads.
          </p>
        </div>
        {endedCount > 0 && (
          <Link
            href={showAll ? "/staff/dashboard" : "/staff/dashboard?show=all"}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            {showAll ? "Hide past events" : `Show past events (${endedCount})`}
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-slate-600">
          No upcoming events.
        </p>
      ) : (
        <ul className="space-y-4">
          {events.map((e) => {
            const c = dashboardCounts(e, now);
            return (
              <li key={e.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <h2 className="text-lg font-semibold">{e.title}</h2>
                  <div className="flex gap-1.5">
                    {e.status !== "published" && (
                      <Badge
                        label={e.status === "draft" ? "Draft" : "Closed"}
                        className={
                          e.status === "draft"
                            ? "bg-slate-100 text-slate-800 ring-slate-500/20"
                            : "bg-red-50 text-red-800 ring-red-600/20"
                        }
                      />
                    )}
                    <Badge {...PHASE[c.phase]} />
                  </div>
                </div>
                <p className="text-sm text-slate-600">
                  {formatDate(e.starts_at)} · {formatTimeRange(e.starts_at, e.ends_at)} (Cebu time) · {e.venue}
                </p>

                <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Count label="Capacity" value={c.capacity} hint={`${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`} />
                  <Count label="Confirmed" value={c.confirmed} hint="includes checked in" />
                  <Count label="Checked in" value={c.checkedIn} tone="text-emerald-800" hint={`of ${c.confirmed} confirmed`} />
                  <Count label="Waitlisted" value={c.waitlisted} tone={c.waitlisted > 0 ? "text-amber-800" : undefined} />
                  <Count label="Cancelled" value={c.cancelled} tone={c.cancelled > 0 ? "text-red-800" : undefined} />
                  {c.noShows === null ? (
                    <Count label="No-shows" value="–" hint="shown once it starts" tone="text-slate-400" />
                  ) : (
                    <Count
                      label="No-shows"
                      value={c.noShows}
                      hint={c.phase === "ended" ? "confirmed, never checked in" : "confirmed, not checked in yet"}
                      tone={c.noShows > 0 ? "text-red-800" : undefined}
                    />
                  )}
                </dl>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
                  <Link href={`/staff/events/${e.id}`} className="text-brand-700 hover:underline">
                    Attendee list
                  </Link>
                  {e.status !== "draft" && c.phase !== "ended" && (
                    <Link href={`/staff/check-in?event=${e.id}`} className="text-brand-700 hover:underline">
                      Open check-in
                    </Link>
                  )}
                  {/* A plain link: the route sends the file as a download. */}
                  <a href={`/staff/events/${e.id}/export`} className="text-brand-700 hover:underline">
                    Export CSV
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
