"use client";

import Image from "next/image";
import Link from "next/link";
import { FaHeart } from "react-icons/fa";
import { FiHeart, FiPlus } from "react-icons/fi";
import RatingStars from "./RatingStars";
import { Spinner } from "./Common";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { discountPercent, formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart, addingId } = useCart();
  const { isInWishlist, toggle, pendingId } = useWishlist();
  const liked = isInWishlist(product._id);
  const discount = discountPercent(product.price, product.priceAfterDiscount);
  const finalPrice = discount ? product.priceAfterDiscount! : product.price;

  return (
    <article className="group card relative flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      {discount > 0 && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">-{discount}%</span>
      )}
      <button
        type="button"
        onClick={() => toggle(product._id)}
        disabled={pendingId === product._id}
        className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white shadow transition hover:scale-110 ${
          liked ? "text-red-500" : "text-gray-500"
        }`}
        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      >
        {pendingId === product._id ? <Spinner className="h-4 w-4" /> : liked ? <FaHeart /> : <FiHeart />}
      </button>

      <Link href={`/products/${product._id}`} className="relative block aspect-square bg-gray-50">
        <Image
          src={product.imageCover}
          alt={product.title}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-contain p-3 transition duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <Link href={`/categories/${product.category?._id}`} className="text-xs font-medium text-green-600 hover:underline">
          {product.category?.name}
        </Link>
        <Link href={`/products/${product._id}`} className="line-clamp-2 min-h-10 text-sm font-semibold text-gray-800 hover:text-green-700">
          {product.title}
        </Link>
        <RatingStars value={product.ratingsAverage} count={product.ratingsQuantity} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="font-bold text-gray-900">{formatPrice(finalPrice)}</p>
            {discount > 0 && <p className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</p>}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product._id)}
            disabled={addingId === product._id}
            className="grid h-10 w-10 place-items-center rounded-full bg-green-600 text-white shadow transition hover:bg-green-700 disabled:opacity-60"
            aria-label={`Add ${product.title} to cart`}
          >
            {addingId === product._id ? <Spinner className="h-4 w-4" /> : <FiPlus className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </article>
  );
}
