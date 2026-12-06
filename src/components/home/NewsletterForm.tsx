"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { newsletterSchema, type NewsletterInput } from "@/lib/schemas";

export default function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({ resolver: zodResolver(newsletterSchema), defaultValues: { email: "" } });

  const onSubmit = async () => {
    // The Route API has no newsletter endpoint, so this only confirms on the client.
    await new Promise((r) => setTimeout(r, 400));
    toast.success("Thanks for subscribing!");
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <div className="flex gap-2">
        <input
          {...register("email")}
          type="email"
          placeholder="Your email address"
          className={`input ${dark ? "border-slate-700 bg-slate-800 text-white placeholder:text-slate-500" : ""} ${errors.email ? "input-error" : ""}`}
          aria-label="Email address"
        />
        <button type="submit" className="btn-primary shrink-0" disabled={isSubmitting}>
          {isSubmitting ? "..." : "Subscribe"}
        </button>
      </div>
      {errors.email && <p className="field-error">{errors.email.message}</p>}
    </form>
  );
}
