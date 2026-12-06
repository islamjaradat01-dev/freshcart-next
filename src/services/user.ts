import { apiFetch } from "@/lib/api";
import { getUserToken } from "@/lib/get-token";
import { EMPTY_CART, normalizeCart, type RawCartResponse } from "@/lib/cart";
import type { Address, Cart, Order, Product } from "@/types";

// Data that belongs to the logged-in user. Never cached, always read with the token from the session cookie.
const NO_STORE = { cache: "no-store" as const };

export async function getCart(): Promise<Cart> {
  const token = await getUserToken();
  if (!token) return EMPTY_CART;
  try {
    return normalizeCart(await apiFetch<RawCartResponse>("/cart", { ...NO_STORE, token }));
  } catch {
    return EMPTY_CART; // the API errors when the user has no cart yet
  }
}

export async function getWishlist(): Promise<Product[]> {
  const token = await getUserToken();
  if (!token) return [];
  try {
    const res = await apiFetch<{ data: Product[] }>("/wishlist", { ...NO_STORE, token });
    return res.data ?? [];
  } catch {
    return [];
  }
}

export async function getAddresses(): Promise<Address[]> {
  const token = await getUserToken();
  if (!token) return [];
  try {
    const res = await apiFetch<{ data: Address[] }>("/addresses", { ...NO_STORE, token });
    return res.data ?? [];
  } catch {
    return [];
  }
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const orders = await apiFetch<Order[]>(`/orders/user/${userId}`, NO_STORE);
  return [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
