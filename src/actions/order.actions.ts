"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { failure, invalid, unauthorized } from "@/lib/action-helpers";
import { shippingAddressSchema, type ShippingAddressInput } from "@/lib/schemas";
import type { ActionResult } from "@/types";

export async function createCashOrderAction(cartId: string, address: ShippingAddressInput): Promise<ActionResult> {
  const parsed = shippingAddressSchema.safeParse(address);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch(`/orders/${cartId}`, { method: "POST", token, body: { shippingAddress: parsed.data } });
    revalidatePath("/allorders");
    revalidatePath("/cart");
    return { ok: true, data: null, message: "Order placed successfully!" };
  } catch (error) {
    return failure(error);
  }
}

/** Creates a Stripe checkout session. Stripe sends the user back to {origin}/allorders after paying. */
export async function createCheckoutSessionAction(
  cartId: string,
  address: ShippingAddressInput
): Promise<ActionResult<{ url: string }>> {
  const parsed = shippingAddressSchema.safeParse(address);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();

  const h = await headers();
  const origin = h.get("origin") ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";

  try {
    const res = await apiFetch<{ session?: { url: string } }>(
      `/orders/checkout-session/${cartId}?url=${encodeURIComponent(origin)}`,
      { method: "POST", token, body: { shippingAddress: parsed.data } }
    );
    if (!res.session?.url) return { ok: false, message: "Could not start the online payment" };
    return { ok: true, data: { url: res.session.url } };
  } catch (error) {
    return failure(error);
  }
}
