import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED = ["/cart", "/checkout", "/allorders", "/wishlist", "/profile"];
const GUEST_ONLY = ["/login", "/register", "/forgot-password", "/verify-code", "/reset-password"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Not logged in → send to /login and come back afterwards.
  if (!token && PROTECTED.some((p) => pathname.startsWith(p))) {
    const url = new URL("/login", req.url);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }

  // Already logged in → auth pages make no sense.
  if (token && GUEST_ONLY.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/cart/:path*",
    "/checkout/:path*",
    "/allorders/:path*",
    "/wishlist/:path*",
    "/profile/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/verify-code",
    "/reset-password",
  ],
};
