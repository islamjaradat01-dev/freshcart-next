import { cookies } from "next/headers";
import { decode } from "next-auth/jwt";

const COOKIE_NAMES = ["__Secure-next-auth.session-token", "next-auth.session-token"];

/**
 * Server-only helper: decrypts the NextAuth session cookie and returns the Route API token.
 * The token is never sent to the browser; Server Actions and Server Components call this instead.
 */
export async function getUserToken(): Promise<string | null> {
  const store = await cookies();
  const raw = COOKIE_NAMES.map((name) => store.get(name)?.value).find(Boolean);
  if (!raw) return null;
  try {
    const jwt = await decode({ token: raw, secret: process.env.NEXTAUTH_SECRET! });
    return jwt?.accessToken ?? null;
  } catch {
    return null;
  }
}
