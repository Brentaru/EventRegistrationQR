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
      <ul className="mt-8 border-t-2 border-ink">
        {tools.map((t) => (
          <li key={t.href} className="border-b border-ink/15">
            <Link
              href={t.href}
              className="group flex items-baseline justify-between gap-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
            >
              <span>
                <span className="block font-display text-3xl font-bold uppercase leading-none decoration-accent-500 decoration-2 underline-offset-4 group-hover:underline">
                  {t.title}
                </span>
                <span className="mt-1 block text-ink/70">{t.text}</span>
              </span>
              <span aria-hidden="true" className="font-display text-3xl text-ink/30 group-hover:text-accent-600">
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
    <Suspense fallback={<div className="h-40 animate-pulse rounded-sm bg-ink/5" aria-busy="true" />}>
      <StaffHome />
    </Suspense>
  );
}
