"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { failure, invalid, unauthorized } from "@/lib/action-helpers";
import { addressSchema, type AddressInput } from "@/lib/schemas";
import type { ActionResult, Address } from "@/types";

export async function addAddressAction(values: AddressInput): Promise<ActionResult> {
  const parsed = addressSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error);
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch("/addresses", { method: "POST", token, body: parsed.data });
    revalidatePath("/profile");
    revalidatePath("/checkout");
    return { ok: true, data: null, message: "Address added" };
  } catch (error) {
    return failure(error);
  }
}

export async function removeAddressAction(addressId: string): Promise<ActionResult> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    await apiFetch(`/addresses/${addressId}`, { method: "DELETE", token });
    revalidatePath("/profile");
    revalidatePath("/checkout");
    return { ok: true, data: null, message: "Address removed" };
  } catch (error) {
    return failure(error);
  }
}

export async function getAddressAction(addressId: string): Promise<ActionResult<Address>> {
  const token = await getUserToken();
  if (!token) return unauthorized();
  try {
    const res = await apiFetch<{ data: Address }>(`/addresses/${addressId}`, { token, cache: "no-store" });
    return { ok: true, data: res.data };
  } catch (error) {
    return failure(error);
  }
}
