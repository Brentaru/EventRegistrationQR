import { Suspense } from "react";
import type { Metadata } from "next";
import { StaffBar, StaffBarSkeleton } from "@/features/staff-auth/components/StaffBar";
import { StaffNav, StaffNavFallback } from "@/shared/ui/StaffNav";

export const metadata: Metadata = { robots: { index: false } };

// Layout for every signed-in staff page. The "(signed-in)" folder is a route group: it adds
// no part to the URL, it just keeps these pages apart from /staff/login.
// Note: this layout is NOT the security check (Next.js layouts don't re-run on navigation).
// Each page calls requireStaff() itself.
export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-4">
      <Suspense fallback={<StaffBarSkeleton />}>
        <StaffBar />
      </Suspense>
      <div className="mt-3">
        <Suspense fallback={<StaffNavFallback />}>
          <StaffNav />
        </Suspense>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
