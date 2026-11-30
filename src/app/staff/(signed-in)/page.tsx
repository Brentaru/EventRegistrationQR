import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { ui } from "@/shared/ui/classes";

export const metadata: Metadata = { title: "Staff" };

async function StaffHome() {
  const staff = await requireStaff(); // the real access check for this page

  const tools = [
    { href: "/staff/check-in", title: "Check-in", text: "Scan or type ticket codes at the door." },
    { href: "/staff/dashboard", title: "Dashboard", text: "Counts for every upcoming event, and CSV exports." },
    { href: "/staff/events", title: "Events", text: "Create and edit events, and see who registered." },
  ];

  return (
    <>
      <h1 className={ui.pageTitle}>Hello, {staff.name.split(" ")[0]}</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {tools.map((t, i) => (
          <li key={t.href} className={i === 0 ? "sm:col-span-3" : ""}>
            <Link
              href={t.href}
              className={`group flex h-full items-start justify-between gap-4 rounded-2xl border p-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 ${
                i === 0 ? "border-ink bg-ink text-white hover:bg-brand-900" : "border-ink/10 bg-white hover:border-ink/25"
              }`}
            >
              <span>
                <span className="block text-xl font-bold tracking-tight">{t.title}</span>
                <span className={`mt-1 block text-sm ${i === 0 ? "text-white/70" : "text-ink/65"}`}>{t.text}</span>
              </span>
              <span aria-hidden="true" className={`text-xl ${i === 0 ? "text-accent-400" : "text-ink/30 group-hover:text-accent-600"}`}>
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function StaffHomePage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-ink/5" aria-busy="true" />}>
      <StaffHome />
    </Suspense>
  );
}
