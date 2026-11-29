import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/features/staff-auth/token";

// First line of defence for staff pages: a fast check of the signed session cookie, with no
// database call. Every staff page and action still calls requireStaff() itself, because the
// Next.js docs warn that Proxy alone is not a full authorization solution.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/staff/login") return NextResponse.next();

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.redirect(new URL("/staff/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/staff/:path*"],
};
