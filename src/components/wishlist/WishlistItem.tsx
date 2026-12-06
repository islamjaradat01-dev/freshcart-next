"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiShoppingCart, FiTrash2 } from "react-icons/fi";
import RatingStars from "@/components/ui/RatingStars";
import { Spinner } from "@/components/ui/Common";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export default function WishlistItem({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, addingId } = useCart();
  const { toggle, pendingId } = useWishlist();

  const remove = async () => {
    // The Server Action calls revalidatePath("/wishlist"); refresh re-renders this Server Component page.
    if (await toggle(product._id)) router.refresh();
  };

  const moveToCart = async () => {
    if (await addToCart(product._id)) await remove();
  };

  return (
    <li className="card flex gap-4 p-4">
      <Link href={`/products/${product._id}`} className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-50">
        <Image src={product.imageCover} alt={product.title} fill sizes="112px" className="object-contain p-1" />
      </Link>
      <div className="flex flex-1 flex-col gap-1">
        <Link href={`/products/${product._id}`} className="line-clamp-2 font-semibold text-gray-900 hover:text-green-700">{product.title}</Link>
        <p className="text-xs text-gray-500">{product.category?.name}</p>
        <RatingStars value={product.ratingsAverage} />
        <p className="font-bold text-green-700">{formatPrice(product.priceAfterDiscount ?? product.price)}</p>
        <div className="mt-auto flex gap-2 pt-2">
          <button type="button" onClick={moveToCart} disabled={addingId === product._id} className="btn-primary px-3 py-2">
            {addingId === product._id ? <Spinner className="h-4 w-4" /> : <FiShoppingCart />} Move to cart
          </button>
          <button type="button" onClick={remove} disabled={pendingId === product._id} className="btn border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50">
            {pendingId === product._id ? <Spinner className="h-4 w-4" /> : <FiTrash2 />} Remove
          </button>
        </div>
      </div>
    </li>
  );
}
