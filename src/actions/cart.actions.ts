"use server";

import { revalidatePath } from "next/cache";
import { API_V2_URL, apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { failure, invalid, unauthorized } from "@/lib/action-helpers";
import { EMPTY_CART, isPopulated, normalizeCart, type RawCartResponse } from "@/lib/cart";
import { couponSchema } from "@/lib/schemas";
import type { ActionResult, Cart } from "@/types";

async function fetchCart(token: string): Promise<Cart> {
  try {
    return normalizeCart(await apiFetch<RawCartResponse>("/cart", { token, cache: "no-store" }));
  } catch {
    return EMPTY_CART;
  }
}

/** Turns any cart response into a full Cart, refetching when products came back as ids only. */
async function toCart(res: RawCartResponse, token: string) {
  const cart = normalizeCart(res);
  return isPopulated(cart) ? cart : fetchCart(token);
}

export async function addToCartAction(productId: string): Promise<ActionResult<Cart>> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    const res = await apiFetch<RawCartResponse>("/cart", { method: "POST", token, body: { productId } });
    revalidatePath("/cart");
    return { ok: true, data: await toCart(res, token), message: res.message ?? "Product added to your cart" };
  } catch (error) {
    return failure(error);
  }
}

export async function updateCartItemAction(productId: string, count: number): Promise<ActionResult<Cart>> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    const res =
      count < 1
        ? await apiFetch<RawCartResponse>(`/cart/${productId}`, { method: "DELETE", token })
        : await apiFetch<RawCartResponse>(`/cart/${productId}`, { method: "PUT", token, body: { count } });
    revalidatePath("/cart");
    return { ok: true, data: await toCart(res, token), message: count < 1 ? "Item removed from cart" : undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function removeCartItemAction(productId: string): Promise<ActionResult<Cart>> {
  return updateCartItemAction(productId, 0);
}

export async function clearCartAction(): Promise<ActionResult<Cart>> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch("/cart", { method: "DELETE", token });
    revalidatePath("/cart");
    return { ok: true, data: EMPTY_CART, message: "Your cart is now empty" };
  } catch (error) {
    return failure(error);
  }
}

export async function applyCouponAction(couponName: string): Promise<ActionResult<Cart>> {
  const parsed = couponSchema.safeParse({ couponName });
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    const res = await apiFetch<{ message?: string }>(`${API_V2_URL}/cart/applyCoupon`, {
      method: "PUT",
      token,
      body: parsed.data,
    });
    revalidatePath("/cart");
    return { ok: true, data: await fetchCart(token), message: res.message ?? "Coupon applied" };
  } catch (error) {
    return failure(error);
  }
}
