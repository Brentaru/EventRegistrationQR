import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { listStaffEvents } from "@/features/attendees/queries";
import { formatDate, formatTimeRange } from "@/shared/time";
import { ui } from "@/shared/ui/classes";
import { dashboardCounts, eventPhase, type EventPhase } from "../counts";

const PHASE: Record<EventPhase, { label: string; className: string }> = {
  upcoming: { label: "Upcoming", className: "border-brand-700 text-brand-700" },
  in_progress: { label: "Happening now", className: "border-emerald-700 bg-emerald-700 text-white" },
  ended: { label: "Ended", className: "border-ink/30 text-ink/50" },
};

function Tag({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-sm border px-1.5 py-px font-display text-sm font-bold uppercase tracking-wider ${className}`}
    >
      {label}
    </span>
  );
}

/** One number in the row of counts: big condensed figure over a small label. */
function Count({ label, value, hint, tone = "text-ink" }: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="border-l border-ink/15 py-1 pl-3 first:border-l-0 first:pl-0 max-sm:nth-[3n+1]:border-l-0 max-sm:nth-[3n+1]:pl-0">
      <dt className="text-sm font-medium text-ink/65">{label}</dt>
      <dd className={`font-display text-4xl font-bold leading-tight tabular-nums ${tone}`}>{value}</dd>
      {hint && <dd className="text-xs text-ink/55">{hint}</dd>}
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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={ui.pageTitle}>Dashboard</h1>
          <p className="mt-2 text-ink/70">
            {showAll ? "Every event, soonest first." : "Upcoming and current events, soonest first."} Counts are live
            when the page loads.
          </p>
        </div>
        {endedCount > 0 && (
          <Link href={showAll ? "/staff/dashboard" : "/staff/dashboard?show=all"} className={ui.btnSmall}>
            {showAll ? "Hide past events" : `Show past events (${endedCount})`}
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <p className="border-y border-ink/15 py-8 text-ink/70">No upcoming events.</p>
      ) : (
        <ul className="space-y-10">
          {events.map((e) => {
            const c = dashboardCounts(e, now);
            return (
              <li key={e.id} className="border-t-2 border-ink pt-3">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <h2 className="font-display text-3xl font-bold uppercase leading-none">{e.title}</h2>
                  <div className="flex gap-1.5">
                    {e.status !== "published" && (
                      <Tag
                        label={e.status === "draft" ? "Draft" : "Closed"}
                        className={e.status === "draft" ? "border-ink/40 text-ink/70" : "border-red-700 text-red-700"}
                      />
                    )}
                    <Tag {...PHASE[c.phase]} />
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-ink/70">
                  {formatDate(e.starts_at)} · {formatTimeRange(e.starts_at, e.ends_at)} (Cebu time) · {e.venue}
                </p>

                <dl className="mt-4 grid grid-cols-3 gap-y-4 border-y border-ink/15 py-3 sm:grid-cols-6">
                  <Count label="Capacity" value={c.capacity} hint={`${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`} />
                  <Count label="Confirmed" value={c.confirmed} hint="incl. checked in" />
                  <Count label="Checked in" value={c.checkedIn} tone="text-emerald-800" hint={`of ${c.confirmed}`} />
                  <Count label="Waitlisted" value={c.waitlisted} tone={c.waitlisted > 0 ? "text-amber-700" : undefined} />
                  <Count label="Cancelled" value={c.cancelled} tone={c.cancelled > 0 ? "text-red-700" : undefined} />
                  {c.noShows === null ? (
                    <Count label="No-shows" value="–" hint="after it starts" tone="text-ink/30" />
                  ) : (
                    <Count
                      label="No-shows"
                      value={c.noShows}
                      hint={c.phase === "ended" ? "never checked in" : "not checked in yet"}
                      tone={c.noShows > 0 ? "text-red-700" : undefined}
                    />
                  )}
                </dl>

                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <Link href={`/staff/events/${e.id}`} className={ui.link}>
                    Attendee list
                  </Link>
                  {e.status !== "draft" && c.phase !== "ended" && (
                    <Link href={`/staff/check-in?event=${e.id}`} className={ui.link}>
                      Open check-in
                    </Link>
                  )}
                  {/* A plain link: the route sends the file as a download. */}
                  <a href={`/staff/events/${e.id}/export`} className={ui.link}>
                    Export CSV
                  </a>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
