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
    <nav aria-label="Staff" className="rounded-2xl border border-slate-200/80 bg-white p-1 shadow-sm shadow-slate-900/5">
      <ul className="grid grid-cols-4 gap-1">
        {TABS.map((t) => {
          const active =
            pathname !== null && ("exact" in t ? pathname === t.href : pathname.startsWith(t.href));
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-xl px-1 py-2 text-center text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                  active ? "bg-brand-600 text-white shadow-sm" : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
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
