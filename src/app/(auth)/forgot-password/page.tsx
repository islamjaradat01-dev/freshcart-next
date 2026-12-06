import type { Metadata } from "next";
import Link from "next/link";
import AuthHeading from "@/components/auth/AuthHeading";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading step={1} title="Forgot your password?" subtitle="Enter your email and we will send you a 6-digit reset code." />
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm text-gray-600">
        Remembered it? <Link href="/login" className="font-semibold text-green-700 hover:underline">Back to login</Link>
      </p>
    </>
  );
}
