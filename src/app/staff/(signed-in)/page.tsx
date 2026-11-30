import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/features/staff-auth/session";

export const metadata: Metadata = { title: "Staff" };

async function StaffHome() {
  const staff = await requireStaff(); // the real access check for this page

  const tools = [
    { href: "/staff/check-in", title: "Check-in", text: "Check people in at the door by ticket code." },
    { href: "/staff/dashboard", title: "Dashboard", text: "Counts for every upcoming event, and CSV exports." },
    { href: "/staff/events", title: "Events", text: "Create and edit events, and see who registered." },
  ];

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Hello, {staff.name.split(" ")[0]}</h1>
      <p className="mb-6 text-gray-600">What do you need to do?</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {tools.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className="block h-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:border-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <p className="text-lg font-semibold">{t.title}</p>
              <p className="mt-1 text-sm text-gray-600">{t.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function StaffHomePage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-gray-100" aria-busy="true" />}>
      <StaffHome />
    </Suspense>
  );
}
