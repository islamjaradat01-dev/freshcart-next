import type { Metadata } from "next";
import AuthHeading from "@/components/auth/AuthHeading";
import VerifyCodeForm from "@/components/auth/VerifyCodeForm";

export const metadata: Metadata = { title: "Verify code" };

export default function VerifyCodePage() {
  return (
    <>
      <AuthHeading step={2} title="Check your email" subtitle="Enter the 6-digit code we sent to your email address." />
      <VerifyCodeForm />
    </>
  );
}
