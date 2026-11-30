import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";
import { ArrowRightIcon, CalendarIcon, QrIcon, UsersIcon } from "@/shared/ui/icons";

export const metadata: Metadata = { title: "Staff" };

async function StaffHome() {
  const staff = await requireStaff(); // the real access check for this page

  const tools = [
    { href: "/staff/check-in", title: "Check-in", text: "Scan or type ticket codes at the door.", icon: QrIcon, main: true },
    { href: "/staff/dashboard", title: "Dashboard", text: "Counts for every upcoming event, and CSV exports.", icon: UsersIcon },
    { href: "/staff/events", title: "Events", text: "Create and edit events, and see who registered.", icon: CalendarIcon },
  ];

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Hello, {staff.name.split(" ")[0]}</h1>
      <p className="mb-6 text-slate-600">What do you need to do?</p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {tools.map(({ icon: Icon, ...t }) => (
          <li key={t.href} className={"main" in t ? "sm:col-span-3" : ""}>
            <Link
              href={t.href}
              className={`group flex h-full items-start gap-4 rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                "main" in t
                  ? "border-brand-700 bg-brand-700 text-white"
                  : "border-slate-200/80 bg-white shadow-slate-900/5 hover:border-brand-300"
              }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  "main" in t ? "bg-accent-500 text-ink" : "bg-brand-50 text-brand-600"
                }`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 font-display text-lg font-semibold">
                  {t.title}
                  <ArrowRightIcon className="h-5 w-5 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </span>
                <span className={`mt-1 block text-sm ${"main" in t ? "text-brand-100" : "text-slate-600"}`}>{t.text}</span>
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
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />}>
      <StaffHome />
    </Suspense>
  );
}
