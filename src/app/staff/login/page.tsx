import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasValidSession } from "@/features/staff-auth/session";
import { SignInForm } from "@/features/staff-auth/components/SignInForm";
import { ui } from "@/shared/ui/classes";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false } };

// Already signed in? Skip the form. Reading the cookie is request-time work, so it sits
// inside <Suspense> while the rest of the page shows straight away.
async function RedirectIfSignedIn() {
  if (await hasValidSession()) redirect("/staff");
  return null;
}

export default function StaffLoginPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 py-12">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <h1 className={ui.pageTitle}>Staff sign-in</h1>
      <p className="mb-7 mt-3 text-ink/70">For event organizers and door staff only.</p>
      <SignInForm />
    </main>
  );
}
