"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { resetPasswordAction } from "@/actions/auth.actions";
import { Field, Spinner } from "@/components/ui/Common";
import PasswordField from "@/components/ui/PasswordField";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/schemas";
import { clearResetEmail, readResetEmail } from "@/lib/reset-email";

export default function ResetPasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: "", newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    const saved = readResetEmail();
    if (saved) setValue("email", saved);
  }, [setValue]);

  const onSubmit = async (values: ResetPasswordInput) => {
    const result = await resetPasswordAction(values);
    if (!result.ok) {
      setError("root", { message: result.message });
      return;
    }
    clearResetEmail();
    toast.success("Password updated, logging you in...");
    const res = await signIn("credentials", { email: values.email, password: values.newPassword, redirect: false });
    router.replace(res?.ok ? "/" : "/login");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {errors.root && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">{errors.root.message}</p>}
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" {...register("email")} className={`input ${errors.email ? "input-error" : ""}`} />
      </Field>
      <div>
        <label htmlFor="newPassword" className="label">New password</label>
        <PasswordField id="newPassword" autoComplete="new-password" {...register("newPassword")} hasError={!!errors.newPassword} />
        {errors.newPassword && <p className="field-error">{errors.newPassword.message}</p>}
      </div>
      <div>
        <label htmlFor="confirmPassword" className="label">Confirm new password</label>
        <PasswordField id="confirmPassword" autoComplete="new-password" {...register("confirmPassword")} hasError={!!errors.confirmPassword} />
        {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
      </div>
      <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
        {isSubmitting && <Spinner className="h-4 w-4" />} {isSubmitting ? "Saving..." : "Reset password"}
      </button>
    </form>
  );
}
