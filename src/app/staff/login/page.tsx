import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasValidSession } from "@/features/staff-auth/session";
import { SignInForm } from "@/features/staff-auth/components/SignInForm";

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
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">Staff sign-in</h1>
        <p className="mb-5 mt-1 text-sm text-gray-600">For event organizers and door staff only.</p>
        <SignInForm />
      </div>
    </main>
  );
}
