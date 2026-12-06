"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { updateProfileAction } from "@/actions/auth.actions";
import { Field, Spinner } from "@/components/ui/Common";
import { profileSchema, type ProfileInput } from "@/lib/schemas";

export default function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const { update } = useSession();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name, email, phone: "" } });

  const onSubmit = async (values: ProfileInput) => {
    const result = await updateProfileAction(values);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    // Update the NextAuth session (jwt callback with trigger "update") so the navbar shows the new name.
    await update({ name: result.data.name, email: result.data.email });
    toast.success(result.message ?? "Saved");
    router.refresh();
  };

  const inputClass = (hasError: boolean) => `input ${hasError ? "input-error" : ""}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-lg space-y-4">
      <h2 className="text-xl font-bold text-gray-900">Account details</h2>
      <Field label="Full name" htmlFor="name" error={errors.name?.message}>
        <input id="name" {...register("name")} className={inputClass(!!errors.name)} />
      </Field>
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <input id="email" type="email" {...register("email")} className={inputClass(!!errors.email)} />
      </Field>
      <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
        <input id="phone" type="tel" {...register("phone")} className={inputClass(!!errors.phone)} placeholder="01012345678" />
      </Field>
      <button type="submit" className="btn-primary" disabled={isSubmitting || !isDirty}>
        {isSubmitting && <Spinner className="h-4 w-4" />} Save changes
      </button>
    </form>
  );
}
