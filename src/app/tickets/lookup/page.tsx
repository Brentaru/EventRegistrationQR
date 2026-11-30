import type { Metadata } from "next";
import { LookupForm } from "@/features/tickets/components/LookupForm";
import { ui } from "@/shared/ui/classes";
import { TicketIcon } from "@/shared/ui/icons";

export const metadata: Metadata = { title: "Find my ticket" };

export default function LookupPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <div className={`p-6 sm:p-7 ${ui.card}`}>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-100 text-accent-700">
          <TicketIcon className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Find my ticket</h1>
        <p className="mb-6 mt-1 text-slate-600">Enter your ticket code and the email or mobile number you registered with.</p>
        <LookupForm />
      </div>
    </main>
  );
}
