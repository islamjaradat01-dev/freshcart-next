"use client";

import { useState } from "react";
import { FaHeart } from "react-icons/fa";
import { FiHeart, FiShoppingCart } from "react-icons/fi";
import toast from "react-hot-toast";
import QuantityStepper from "@/components/ui/QuantityStepper";
import { Spinner } from "@/components/ui/Common";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { updateCartItemAction } from "@/actions/cart.actions";

export default function ProductActions({ productId, stock }: { productId: string; stock: number }) {
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const { addToCart, setCount } = useCart();
  const { isInWishlist, toggle, pendingId } = useWishlist();
  const liked = isInWishlist(productId);

  const handleAdd = async () => {
    setBusy(true);
    // POST /cart adds one item (or +1 if it is already there)...
    const cart = await addToCart(productId);
    // ...then PUT /cart/:id sets the final count when more than one was chosen.
    if (cart && quantity > 1) {
      const current = cart.products.find((item) => item.product._id === productId)?.count ?? 1;
      const result = await updateCartItemAction(productId, current - 1 + quantity);
      if (result.ok) setCount(result.data.numOfCartItems);
      else toast.error(result.message);
    }
    setBusy(false);
  };

  const outOfStock = stock < 1;

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-5">
      <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, stock)} disabled={outOfStock || busy} />
      <button type="button" onClick={handleAdd} disabled={outOfStock || busy} className="btn-primary flex-1 py-3">
        {busy ? <Spinner className="h-4 w-4" /> : <FiShoppingCart />} {outOfStock ? "Out of stock" : "Add to cart"}
      </button>
      <button
        type="button"
        onClick={() => toggle(productId)}
        disabled={pendingId === productId}
        className={`btn-ghost py-3 ${liked ? "text-red-500" : ""}`}
        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      >
        {pendingId === productId ? <Spinner className="h-4 w-4" /> : liked ? <FaHeart /> : <FiHeart />}
        <span className="hidden sm:inline">{liked ? "In wishlist" : "Wishlist"}</span>
      </button>
    </div>
  );
}
