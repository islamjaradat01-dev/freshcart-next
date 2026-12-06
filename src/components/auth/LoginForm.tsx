"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Field, Spinner } from "@/components/ui/Common";
import PasswordField from "@/components/ui/PasswordField";
import { loginSchema, type LoginInput } from "@/lib/schemas";

export default function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    // NextAuth Credentials provider: authorize() in src/auth.ts calls the Route API on the server.
    const res = await signIn("credentials", { ...values, redirect: false });
    if (!res || res.error) {
      const message = res?.error && res.error !== "CredentialsSignin" ? res.error : "Incorrect email or password";
      setError("root", { message });
      toast.error(message);
      return;
    }
    toast.success("Welcome back!");
    router.replace(callbackUrl);
    router.refresh(); // re-run the Server Components (layout) with the new session
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {errors.root && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">{errors.root.message}</p>}

      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" autoComplete="email" {...register("email")} className={`input ${errors.email ? "input-error" : ""}`} placeholder="you@example.com" />
      </Field>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
          <Link href="/forgot-password" className="text-sm font-medium text-green-700 hover:underline">Forgot password?</Link>
        </div>
        <PasswordField id="password" autoComplete="current-password" {...register("password")} hasError={!!errors.password} placeholder="Your password" />
        {errors.password && <p className="field-error">{errors.password.message}</p>}
      </div>

      <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
        {isSubmitting && <Spinner className="h-4 w-4" />} {isSubmitting ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}
