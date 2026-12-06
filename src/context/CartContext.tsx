"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { addToCartAction } from "@/actions/cart.actions";
import type { Cart } from "@/types";

interface CartContextValue {
  /** Number of items shown on the navbar badge. */
  count: number;
  setCount: (count: number) => void;
  /** Id of the product currently being added (to show a spinner on that button only). */
  addingId: string | null;
  addToCart: (productId: string) => Promise<Cart | null>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ initialCount, children }: { initialCount: number; children: React.ReactNode }) {
  const [count, setCount] = useState(initialCount);
  const [addingId, setAddingId] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // The layout re-renders on the server after login/logout or router.refresh(): keep the badge in sync.
  useEffect(() => setCount(initialCount), [initialCount]);

  const addToCart = useCallback(
    async (productId: string) => {
      setAddingId(productId);
      const result = await addToCartAction(productId);
      setAddingId(null);

      if (!result.ok) {
        toast.error(result.message);
        if (result.unauthorized) router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
        return null;
      }
      setCount(result.data.numOfCartItems);
      toast.success(result.message ?? "Added to cart");
      return result.data;
    },
    [pathname, router]
  );

  return <CartContext.Provider value={{ count, setCount, addingId, addToCart }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
