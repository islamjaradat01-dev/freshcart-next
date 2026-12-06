"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { addToWishlistAction, removeFromWishlistAction } from "@/actions/wishlist.actions";

interface WishlistContextValue {
  ids: string[];
  isInWishlist: (productId: string) => boolean;
  pendingId: string | null;
  /** Adds or removes the product. Resolves to true when the request succeeded. */
  toggle: (productId: string) => Promise<boolean>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ initialIds, children }: { initialIds: string[]; children: React.ReactNode }) {
  const [ids, setIds] = useState(initialIds);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Compare by content so a new array with the same ids does not reset the state.
  const idsKey = initialIds.join(",");
  useEffect(() => setIds(idsKey ? idsKey.split(",") : []), [idsKey]);

  const isInWishlist = useCallback((productId: string) => ids.includes(productId), [ids]);

  const toggle = useCallback(
    async (productId: string) => {
      setPendingId(productId);
      const result = ids.includes(productId)
        ? await removeFromWishlistAction(productId)
        : await addToWishlistAction(productId);
      setPendingId(null);

      if (!result.ok) {
        toast.error(result.message);
        if (result.unauthorized) router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
        return false;
      }
      setIds(result.data);
      toast.success(result.message ?? "Wishlist updated");
      return true;
    },
    [ids, pathname, router]
  );

  return (
    <WishlistContext.Provider value={{ ids, isInWishlist, pendingId, toggle }}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
