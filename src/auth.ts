import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { jwtDecode } from "jwt-decode";
import { API_URL } from "@/lib/api";
import { loginSchema } from "@/lib/schemas";

interface SigninResponse {
  message: string;
  token: string;
  user: { name: string; email: string; role: string };
}

export const authOptions: NextAuthOptions = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      // Runs on the server: validates with Zod, then logs in against the Route API.
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) throw new Error("Please enter a valid email and password");

        const res = await fetch(`${API_URL}/auth/signin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || "Incorrect email or password");

        const { token, user } = data as SigninResponse;
        const { id } = jwtDecode<{ id: string }>(token);
        return { id, name: user.name, email: user.email, role: user.role, accessToken: token };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // First sign-in: copy what authorize() returned into the encrypted JWT cookie.
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      // useSession().update({ name, email }) after editing the profile.
      if (trigger === "update" && session) {
        if (session.name) token.name = session.name;
        if (session.email) token.email = session.email;
      }
      return token;
    },
    async session({ session, token }) {
      // Only safe fields reach the browser; the API token stays on the server.
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.name = token.name;
      session.user.email = token.email;
      return session;
    },
  },
};
