"use client";

import { signOut } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { changePasswordAction } from "@/actions/auth.actions";
import { Spinner } from "@/components/ui/Common";
import PasswordField from "@/components/ui/PasswordField";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/schemas";

export default function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", rePassword: "" },
  });

  const onSubmit = async (values: ChangePasswordInput) => {
    const result = await changePasswordAction(values);
    if (!result.ok) {
      setError("currentPassword", { message: result.message });
      return;
    }
    // The old API token is no longer valid, so the user logs in again with the new password.
    toast.success(result.message ?? "Password changed");
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-lg space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Change password</h2>
      <div>
        <label htmlFor="currentPassword" className="label">Current password</label>
        <PasswordField id="currentPassword" autoComplete="current-password" {...register("currentPassword")} hasError={!!errors.currentPassword} />
        {errors.currentPassword && <p className="field-error">{errors.currentPassword.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className="label">New password</label>
        <PasswordField id="password" autoComplete="new-password" {...register("password")} hasError={!!errors.password} />
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>
      <div>
        <label htmlFor="rePassword" className="label">Confirm new password</label>
        <PasswordField id="rePassword" autoComplete="new-password" {...register("rePassword")} hasError={!!errors.rePassword} />
        {errors.rePassword && <p className="field-error">{errors.rePassword.message}</p>}
      </div>
      <button type="submit" className="btn-primary" disabled={isSubmitting}>
        {isSubmitting && <Spinner className="h-4 w-4" />} Update password
      </button>
    </form>
  );
}
