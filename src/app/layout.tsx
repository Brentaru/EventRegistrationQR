import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Poppins } from "next/font/google";
import { Logo } from "@/shared/ui/Logo";
import "./globals.css";

// Body text: Geist. Headings: Poppins, the geometric letters of the QuickCheck logo.
const body = Geist({
  variable: "--font-body",
  subsets: ["latin"],
});

const heading = Poppins({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "QuickCheck · Event registration & QR check-in",
    template: "%s · QuickCheck",
  },
  description: "Register for events in Cebu, get a QR ticket, and check in at the door in seconds.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#11506a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-2.5">
            <Link
              href="/"
              aria-label="QuickCheck home"
              className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
            >
              <Logo />
            </Link>
            <Link
              href="/tickets/lookup"
              className="whitespace-nowrap rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-sm font-semibold text-brand-700 hover:border-brand-300 hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Find my ticket
            </Link>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="mt-10 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 px-4 py-5 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-semibold text-slate-700">QuickCheck</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              Register, get your QR, walk right in.
            </p>
            <Link href="/staff/login" className="font-medium text-slate-600 hover:text-brand-700 hover:underline">
              Staff sign-in
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
