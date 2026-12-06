import type { Metadata } from "next";
import AuthHeading from "@/components/auth/AuthHeading";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading step={3} title="Set a new password" subtitle="Choose a strong password you have not used before." />
      <ResetPasswordForm />
    </>
  );
}
