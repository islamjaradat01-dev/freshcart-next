"use client";

import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { registerAction } from "@/actions/auth.actions";
import { Field, Spinner } from "@/components/ui/Common";
import PasswordField from "@/components/ui/PasswordField";
import { passwordStrength, registerSchema, type RegisterInput } from "@/lib/schemas";

export default function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", rePassword: "", terms: false },
  });

  const password = watch("password");
  const strength = passwordStrength(password);

  const onSubmit = async (values: RegisterInput) => {
    // Server Action: validates again with the same Zod schema, then calls /auth/signup.
    const result = await registerAction(values);
    if (!result.ok) {
      setError("root", { message: result.message });
      toast.error(result.message);
      return;
    }
    toast.success("Account created! Logging you in...");
    const res = await signIn("credentials", { email: values.email, password: values.password, redirect: false });
    router.replace(res?.ok ? "/" : "/login");
    router.refresh();
  };

  const inputClass = (hasError: boolean) => `input ${hasError ? "input-error" : ""}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {errors.root && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">{errors.root.message}</p>}

      <Field label="Full name" htmlFor="name" error={errors.name?.message}>
        <input id="name" autoComplete="name" {...register("name")} className={inputClass(!!errors.name)} placeholder="Ahmed Ali" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" {...register("email")} className={inputClass(!!errors.email)} placeholder="you@example.com" />
        </Field>
        <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
          <input id="phone" type="tel" autoComplete="tel" {...register("phone")} className={inputClass(!!errors.phone)} placeholder="01012345678" />
        </Field>
      </div>

      <div>
        <label htmlFor="password" className="label">Password</label>
        <PasswordField id="password" autoComplete="new-password" {...register("password")} hasError={!!errors.password} placeholder="Create a password" />
        {password && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
              <div className={`h-full ${strength.color} ${strength.width} transition-all`} />
            </div>
            <span className="text-xs text-gray-500">{strength.label}</span>
          </div>
        )}
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>

      <div>
        <label htmlFor="rePassword" className="label">Confirm password</label>
        <PasswordField id="rePassword" autoComplete="new-password" {...register("rePassword")} hasError={!!errors.rePassword} placeholder="Repeat your password" />
        {errors.rePassword && <p className="field-error">{errors.rePassword.message}</p>}
      </div>

      <div>
        <label className="flex items-start gap-2 text-sm text-gray-600">
          <input type="checkbox" {...register("terms")} className="mt-0.5 h-4 w-4 accent-green-600" />
          I agree to the Terms of Service and Privacy Policy
        </label>
        {errors.terms && <p className="field-error">{errors.terms.message}</p>}
      </div>

      <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
        {isSubmitting && <Spinner className="h-4 w-4" />} {isSubmitting ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
