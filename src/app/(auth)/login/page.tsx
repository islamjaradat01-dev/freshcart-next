import type { Metadata } from "next";
import Link from "next/link";
import AuthHeading from "@/components/auth/AuthHeading";
import LoginForm from "@/components/auth/LoginForm";
import { safeCallbackUrl } from "@/lib/safe-callback";
import { param, type SearchParams } from "@/lib/utils";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const callbackUrl = safeCallbackUrl(param((await searchParams).callbackUrl));
  return (
    <>
      <AuthHeading title="Welcome back" subtitle="Log in to continue shopping." />
      <LoginForm callbackUrl={callbackUrl} />
      <p className="mt-6 text-center text-sm text-gray-600">
        New to FreshCart?{" "}
        <Link href="/register" className="font-semibold text-green-700 hover:underline">Create an account</Link>
      </p>
    </>
  );
}
