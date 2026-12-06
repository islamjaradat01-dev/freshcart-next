"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { failure, invalid, unauthorized } from "@/lib/action-helpers";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
  verifyCodeSchema,
  type ChangePasswordInput,
  type ForgotPasswordInput,
  type ProfileInput,
  type RegisterInput,
  type ResetPasswordInput,
  type VerifyCodeInput,
} from "@/lib/schemas";
import type { ActionResult } from "@/types";

export async function registerAction(values: RegisterInput): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  const { terms: _terms, ...body } = parsed.data;
  try {
    await apiFetch("/auth/signup", { method: "POST", body });
    return { ok: true, data: null, message: "Account created successfully" };
  } catch (error) {
    return failure(error);
  }
}

export async function forgotPasswordAction(values: ForgotPasswordInput): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  try {
    const res = await apiFetch<{ message?: string }>("/auth/forgotPasswords", { method: "POST", body: parsed.data });
    return { ok: true, data: null, message: res.message ?? "Reset code sent to your email" };
  } catch (error) {
    return failure(error);
  }
}

export async function verifyResetCodeAction(values: VerifyCodeInput): Promise<ActionResult> {
  const parsed = verifyCodeSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  try {
    await apiFetch("/auth/verifyResetCode", { method: "POST", body: parsed.data });
    return { ok: true, data: null, message: "Code verified" };
  } catch (error) {
    return failure(error);
  }
}

export async function resetPasswordAction(values: ResetPasswordInput): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  try {
    await apiFetch("/auth/resetPassword", {
      method: "PUT",
      body: { email: parsed.data.email, newPassword: parsed.data.newPassword },
    });
    return { ok: true, data: null, message: "Password reset successfully" };
  } catch (error) {
    return failure(error);
  }
}

export async function changePasswordAction(values: ChangePasswordInput): Promise<ActionResult> {
  const parsed = changePasswordSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch("/users/changeMyPassword", { method: "PUT", token, body: parsed.data });
    return { ok: true, data: null, message: "Password changed, please log in again" };
  } catch (error) {
    return failure(error);
  }
}

export async function updateProfileAction(values: ProfileInput): Promise<ActionResult<{ name: string; email: string }>> {
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  // The API rejects an unchanged email as "already in use", so only send it when it changed.
  const session = await getServerSession(authOptions);
  const { email, ...rest } = parsed.data;
  const body = email.toLowerCase() === session?.user.email?.toLowerCase() ? rest : parsed.data;
  try {
    const res = await apiFetch<{ user?: { name: string; email: string } }>("/users/updateMe/", {
      method: "PUT",
      token,
      body,
    });
    return {
      ok: true,
      data: { name: res.user?.name ?? parsed.data.name, email: res.user?.email ?? parsed.data.email },
      message: "Profile updated successfully",
    };
  } catch (error) {
    return failure(error);
  }
}
