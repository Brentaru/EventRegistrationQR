"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Tabs across the top of every staff page. Only navigation: each page still does its own
// access check (requireStaff / requireOrganizer).
const TABS = [
  { href: "/staff", label: "Home", exact: true },
  { href: "/staff/check-in", label: "Check-in" },
  { href: "/staff/dashboard", label: "Dashboard" },
  { href: "/staff/events", label: "Events" },
] as const;

function Tabs({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Staff" className="border-b-2 border-ink">
      <ul className="-mb-0.5 flex gap-5 overflow-x-auto sm:gap-8">
        {TABS.map((t) => {
          const active =
            pathname !== null && ("exact" in t ? pathname === t.href : pathname.startsWith(t.href));
          return (
            <li key={t.href} className="shrink-0">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`block border-b-4 pb-1.5 pt-1 font-display text-xl font-semibold uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 ${
                  active ? "border-accent-500 text-ink" : "border-transparent text-ink/50 hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The tabs with the current page highlighted. Reads the URL, so it sits inside <Suspense>. */
export function StaffNav() {
  return <Tabs pathname={usePathname()} />;
}

/** Same tabs with nothing highlighted, shown for the moment before the URL is known. */
export function StaffNavFallback() {
  return <Tabs pathname={null} />;
}
