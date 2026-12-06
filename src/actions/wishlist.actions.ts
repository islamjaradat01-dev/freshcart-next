"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { failure, unauthorized } from "@/lib/action-helpers";
import type { ActionResult } from "@/types";

type WishlistIdsResponse = { message?: string; data: string[] };

export async function addToWishlistAction(productId: string): Promise<ActionResult<string[]>> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    const res = await apiFetch<WishlistIdsResponse>("/wishlist", { method: "POST", token, body: { productId } });
    revalidatePath("/wishlist");
    return { ok: true, data: res.data, message: res.message ?? "Added to your wishlist" };
  } catch (error) {
    return failure(error);
  }
}

export async function removeFromWishlistAction(productId: string): Promise<ActionResult<string[]>> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    const res = await apiFetch<WishlistIdsResponse>(`/wishlist/${productId}`, { method: "DELETE", token });
    revalidatePath("/wishlist");
    return { ok: true, data: res.data, message: res.message ?? "Removed from your wishlist" };
  } catch (error) {
    return failure(error);
  }
}
