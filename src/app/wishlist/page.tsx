import type { Metadata } from "next";
import { FiHeart } from "react-icons/fi";
import { EmptyState, PageHeader } from "@/components/ui/Common";
import WishlistItem from "@/components/wishlist/WishlistItem";
import { getWishlist } from "@/services/user";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const products = await getWishlist();
  return (
    <>
      <PageHeader title="My wishlist" subtitle={`${products.length} saved products`} />
      <div className="container-x py-8">
        {products.length === 0 ? (
          <EmptyState icon={<FiHeart />} title="Your wishlist is empty" description="Tap the heart on any product to save it here." action={{ href: "/products", label: "Discover products" }} />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {products.map((product) => (
              <WishlistItem key={product._id} product={product} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
