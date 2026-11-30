import type { Metadata } from "next";
import { LookupForm } from "@/features/tickets/components/LookupForm";
import { ui } from "@/shared/ui/classes";

export const metadata: Metadata = { title: "Find my ticket" };

export default function LookupPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className={ui.pageTitle}>Find my ticket</h1>
      <p className="mb-6 mt-2 text-ink/65">Enter your ticket code and the email or mobile number you registered with.</p>
      <div className={`p-5 sm:p-7 ${ui.card}`}>
        <LookupForm />
      </div>
    </main>
  );
}
