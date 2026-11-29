import type { Metadata } from "next";
import { LookupForm } from "@/features/tickets/components/LookupForm";

export const metadata: Metadata = { title: "Find my ticket" };

export default function LookupPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold">Find my ticket</h1>
        <p className="mb-5 mt-1 text-gray-600">Enter your ticket code and the email or mobile number you registered with.</p>
        <LookupForm />
      </div>
    </main>
  );
}
