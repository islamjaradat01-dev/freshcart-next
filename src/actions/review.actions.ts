"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { failure, invalid, unauthorized } from "@/lib/action-helpers";
import { reviewSchema, type ReviewInput } from "@/lib/schemas";
import type { ActionResult } from "@/types";

export async function addReviewAction(productId: string, values: ReviewInput): Promise<ActionResult> {
  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch(`/products/${productId}/reviews`, { method: "POST", token, body: parsed.data });
    revalidatePath(`/products/${productId}`);
    return { ok: true, data: null, message: "Thanks for your review!" };
  } catch (error) {
    return failure(error);
  }
}

export async function updateReviewAction(reviewId: string, productId: string, values: ReviewInput): Promise<ActionResult> {
  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch(`/reviews/${reviewId}`, { method: "PUT", token, body: parsed.data });
    revalidatePath(`/products/${productId}`);
    return { ok: true, data: null, message: "Review updated" };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteReviewAction(reviewId: string, productId: string): Promise<ActionResult> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch(`/reviews/${reviewId}`, { method: "DELETE", token });
    revalidatePath(`/products/${productId}`);
    return { ok: true, data: null, message: "Review deleted" };
  } catch (error) {
    return failure(error);
  }
}
