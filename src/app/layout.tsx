import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Cebu Events · Register & QR Check-in",
    template: "%s · Cebu Events",
  },
  description: "Register for events in Cebu and get a QR ticket for check-in at the door.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-gray-50 text-gray-900">
        <header className="border-b border-gray-200 bg-white">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold">
              Cebu Events
            </Link>
            <Link href="/tickets/lookup" className="text-sm font-medium text-blue-700 hover:underline">
              Find my ticket
            </Link>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-gray-200 bg-white">
          <div className="mx-auto w-full max-w-4xl px-4 py-4 text-sm text-gray-500">
            <Link href="/staff/login" className="hover:underline">
              Staff sign-in
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
