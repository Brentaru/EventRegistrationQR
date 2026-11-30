import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasValidSession } from "@/features/staff-auth/session";
import { SignInForm } from "@/features/staff-auth/components/SignInForm";
import { LogoMark } from "@/shared/ui/Logo";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false } };

// Already signed in? Skip the form. Reading the cookie is request-time work, so it sits
// inside <Suspense> while the rest of the page shows straight away.
async function RedirectIfSignedIn() {
  if (await hasValidSession()) redirect("/staff");
  return null;
}

export default function StaffLoginPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-10">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5">
        <div className="flex items-center gap-3 bg-brand-700 px-6 py-5 text-white">
          <span className="rounded-xl bg-white p-1.5">
            <LogoMark className="h-8 w-8" />
          </span>
          <div>
            <h1 className="text-xl font-bold">Staff sign-in</h1>
            <p className="text-sm text-brand-100">For event organizers and door staff only.</p>
          </div>
        </div>
        <div className="p-6">
          <SignInForm />
        </div>
      </div>
    </main>
  );
}
