import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Wordmark } from "@/shared/ui/Logo";
import { DotGridSpotlight } from "@/shared/ui/DotGridSpotlight";
import "./globals.css";

// Plus Jakarta Sans for everything; a mono face only for ticket codes.
const sans = Plus_Jakarta_Sans({
  variable: "--font-sans-family",
  subsets: ["latin"],
});

const code = IBM_Plex_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  weight: ["500", "600"],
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
  themeColor: "#f4f7f9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${code.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <DotGridSpotlight />
        <header className="border-b border-ink/10 bg-white">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link
              href="/"
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-500"
            >
              <Wordmark height={26} priority />
            </Link>
            <Link
              href="/tickets/lookup"
              className="text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
            >
              Find my ticket
            </Link>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="mt-16 border-t border-ink/10">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-ink/60">
            <p>QuickCheck · Cebu</p>
            <Link href="/staff/login" className="font-semibold text-ink/70 hover:text-ink">
              Staff sign-in
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
