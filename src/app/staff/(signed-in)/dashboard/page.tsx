import { Suspense } from "react";
import type { Metadata } from "next";
import { Dashboard } from "@/features/dashboard/components/Dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage({ searchParams }: PageProps<"/staff/dashboard">) {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-slate-100" aria-busy="true" />}>
      {searchParams.then((q) => (
        <Dashboard showAll={q.show === "all"} />
      ))}
    </Suspense>
  );
}
