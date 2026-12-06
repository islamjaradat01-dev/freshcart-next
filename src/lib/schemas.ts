import { z } from "zod";

// One place for every validation rule. The same schemas run in the browser (React Hook Form)
// and again on the server inside the Server Actions, so invalid data never reaches the API.

export const PHONE_REGEX = /^01[0125][0-9]{8}$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;

const email = z.string().trim().min(1, "Email is required").email("Enter a valid email address");
const password = z
  .string()
  .min(1, "Password is required")
  .regex(PASSWORD_REGEX, "At least 6 characters with an uppercase letter, a lowercase letter and a number");
const phone = z.string().min(1, "Phone is required").regex(PHONE_REGEX, "Enter a valid Egyptian phone number");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Name must be at least 3 characters").max(20, "Name must be at most 20 characters"),
    email,
    phone,
    password,
    rePassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((v) => v, "You must accept the terms"),
  })
  .refine((v) => v.password === v.rePassword, { path: ["rePassword"], message: "Passwords do not match" });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const verifyCodeSchema = z.object({
  resetCode: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});
export type VerifyCodeInput = z.infer<typeof verifyCodeSchema>;

export const resetPasswordSchema = z
  .object({
    email,
    newPassword: password,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password,
    rePassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((v) => v.password === v.rePassword, { path: ["rePassword"], message: "Passwords do not match" });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  email,
  phone,
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const addressSchema = z.object({
  name: z.string().trim().min(1, "Address name is required"),
  details: z.string().trim().min(5, "Please add more details"),
  phone,
  city: z.string().trim().min(1, "City is required"),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const shippingAddressSchema = addressSchema.omit({ name: true });
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

export const checkoutSchema = z
  .object({
    addressId: z.string().min(1),
    details: z.string().trim().optional(),
    phone: z.string().optional(),
    city: z.string().trim().optional(),
    saveAddress: z.boolean(),
    addressName: z.string().trim().optional(),
    paymentMethod: z.enum(["cash", "online"]),
  })
  .superRefine((v, ctx) => {
    if (v.addressId !== "new") return;
    const result = shippingAddressSchema.safeParse({ details: v.details ?? "", phone: v.phone ?? "", city: v.city ?? "" });
    if (!result.success) {
      result.error.issues.forEach((issue) => ctx.addIssue(issue));
    }
  });
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const reviewSchema = z.object({
  rating: z.number().min(1, "Please choose a rating").max(5),
  review: z.string().trim().min(3, "Review is too short"),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

export const couponSchema = z.object({ couponName: z.string().trim().min(1, "Enter a coupon code") });
export type CouponInput = z.infer<typeof couponSchema>;

export const newsletterSchema = z.object({ email });
export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const searchSchema = z.object({ keyword: z.string().trim() });
export type SearchInput = z.infer<typeof searchSchema>;

const priceText = z.string().trim().regex(/^(\d+(\.\d+)?)?$/, "Enter a valid number");

/** The filters sidebar on /search. Values stay strings because they end up in the URL. */
export const filtersSchema = z
  .object({
    keyword: z.string().trim().max(60, "Keyword is too long"),
    categories: z.array(z.string()),
    brand: z.string(),
    min: priceText,
    max: priceText,
  })
  .refine((v) => !v.min || !v.max || Number(v.min) <= Number(v.max), {
    path: ["max"],
    message: "Max must be greater than min",
  });
export type FiltersInput = z.infer<typeof filtersSchema>;

export function passwordStrength(value = "") {
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  if (score <= 2) return { label: "Weak", color: "bg-red-500", width: "w-1/3" };
  if (score <= 3) return { label: "Medium", color: "bg-yellow-500", width: "w-2/3" };
  return { label: "Strong", color: "bg-green-600", width: "w-full" };
}
