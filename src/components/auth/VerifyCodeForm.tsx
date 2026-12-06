"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { forgotPasswordAction, verifyResetCodeAction } from "@/actions/auth.actions";
import { Spinner } from "@/components/ui/Common";
import { verifyCodeSchema, type VerifyCodeInput } from "@/lib/schemas";
import { readResetEmail } from "@/lib/reset-email";

export default function VerifyCodeForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [resending, startResend] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyCodeInput>({ resolver: zodResolver(verifyCodeSchema), defaultValues: { resetCode: "" } });

  useEffect(() => setEmail(readResetEmail()), []);

  const onSubmit = async (values: VerifyCodeInput) => {
    const result = await verifyResetCodeAction(values);
    if (!result.ok) {
      setError("resetCode", { message: result.message });
      return;
    }
    toast.success("Code verified");
    router.push("/reset-password");
  };

  const resend = () =>
    startResend(async () => {
      if (!email) {
        router.push("/forgot-password");
        return;
      }
      const result = await forgotPasswordAction({ email });
      if (result.ok) toast.success("A new code was sent");
      else toast.error(result.message);
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {email && (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
          Code sent to <strong>{email}</strong>
        </p>
      )}
      <div>
        <label htmlFor="resetCode" className="label">Reset code</label>
        <input
          id="resetCode"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          {...register("resetCode")}
          className={`input text-center text-2xl font-bold tracking-[0.6em] ${errors.resetCode ? "input-error" : ""}`}
          placeholder="••••••"
        />
        {errors.resetCode && <p className="field-error">{errors.resetCode.message}</p>}
      </div>
      <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
        {isSubmitting && <Spinner className="h-4 w-4" />} {isSubmitting ? "Verifying..." : "Verify code"}
      </button>
      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-gray-600 hover:underline">Change email</Link>
        <button type="button" onClick={resend} disabled={resending} className="font-semibold text-green-700 hover:underline disabled:opacity-50">
          {resending ? "Sending..." : "Resend code"}
        </button>
      </div>
    </form>
  );
}
