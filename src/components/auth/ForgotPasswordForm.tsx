"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { forgotPasswordAction } from "@/actions/auth.actions";
import { Field, Spinner } from "@/components/ui/Common";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/schemas";
import { saveResetEmail } from "@/lib/reset-email";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });

  const onSubmit = async (values: ForgotPasswordInput) => {
    const result = await forgotPasswordAction(values);
    if (!result.ok) {
      setError("email", { message: result.message });
      return;
    }
    saveResetEmail(values.email);
    toast.success(result.message ?? "Code sent");
    router.push("/verify-code");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" {...register("email")} className={`input ${errors.email ? "input-error" : ""}`} placeholder="you@example.com" />
      </Field>
      <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
        {isSubmitting && <Spinner className="h-4 w-4" />} {isSubmitting ? "Sending..." : "Send reset code"}
      </button>
    </form>
  );
}
