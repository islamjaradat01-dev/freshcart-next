import type { Cart, CartItem } from "@/types";

export interface RawCartResponse {
  numOfCartItems?: number;
  cartId?: string;
  message?: string;
  data?: { _id?: string; totalCartPrice?: number; products?: CartItem[] };
}

export const EMPTY_CART: Cart = { cartId: null, numOfCartItems: 0, totalCartPrice: 0, products: [] };

export function normalizeCart(res: RawCartResponse): Cart {
  return {
    cartId: res.cartId ?? res.data?._id ?? null,
    numOfCartItems: res.numOfCartItems ?? res.data?.products?.length ?? 0,
    totalCartPrice: res.data?.totalCartPrice ?? 0,
    products: res.data?.products ?? [],
  };
}

/** Some cart endpoints return products as plain ids instead of full objects. */
export const isPopulated = (cart: Cart) => cart.products.every((p) => typeof p.product === "object");
