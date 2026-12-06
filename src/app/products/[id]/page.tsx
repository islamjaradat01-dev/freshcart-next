import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { Breadcrumb, SectionTitle } from "@/components/ui/Common";
import RatingStars from "@/components/ui/RatingStars";
import ProductGrid from "@/components/ui/ProductGrid";
import ProductGallery from "@/components/product/ProductGallery";
import ProductActions from "@/components/product/ProductActions";
import Reviews from "@/components/product/Reviews";
import { getProduct, getProductReviews, getProducts } from "@/services/catalog";
import { discountPercent, formatPrice } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  return { title: product?.title ?? "Product not found", description: product?.description };
}

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const [reviews, related, session] = await Promise.all([
    getProductReviews(id),
    getProducts({ "category[in]": product.category._id, limit: 6 }).then((r) => r.data.filter((p) => p._id !== id).slice(0, 5)).catch(() => []),
    getServerSession(authOptions),
  ]);

  const discount = discountPercent(product.price, product.priceAfterDiscount);
  const images = [product.imageCover, ...product.images.filter((img) => img !== product.imageCover)];

  return (
    <div className="container-x space-y-14 py-8">
      <Breadcrumb
        items={[
          { label: "Products", href: "/products" },
          { label: product.category.name, href: `/categories/${product.category._id}` },
          { label: product.title },
        ]}
      />

      <section className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={images} title={product.title} />

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link href={`/categories/${product.category._id}`} className="rounded-full bg-green-50 px-3 py-1 text-green-700">{product.category.name}</Link>
            {product.brand && (
              <Link href={`/brands/${product.brand._id}`} className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">{product.brand.name}</Link>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{product.title}</h1>
          <RatingStars value={product.ratingsAverage} count={product.ratingsQuantity} size="text-base" />

          <div className="flex items-end gap-3">
            <span className="text-3xl font-extrabold text-gray-900">{formatPrice(discount ? product.priceAfterDiscount : product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-sm font-bold text-red-600">Save {discount}%</span>
              </>
            )}
          </div>

          <p className="leading-relaxed text-gray-600">{product.description}</p>

          <ul className="grid grid-cols-2 gap-3 text-sm">
            <li className="rounded-lg bg-gray-50 px-4 py-3">
              <span className="block text-gray-500">Availability</span>
              <span className={`font-semibold ${product.quantity > 0 ? "text-green-700" : "text-red-600"}`}>
                {product.quantity > 0 ? `${product.quantity} in stock` : "Out of stock"}
              </span>
            </li>
            <li className="rounded-lg bg-gray-50 px-4 py-3">
              <span className="block text-gray-500">Sold</span>
              <span className="font-semibold text-gray-800">{product.sold ?? 0} items</span>
            </li>
          </ul>

          <ProductActions productId={product._id} stock={product.quantity} />
        </div>
      </section>

      <Reviews productId={product._id} reviews={reviews} currentUserId={session?.user.id} />

      {related.length > 0 && (
        <section>
          <SectionTitle title="You may also" highlight="like" href={`/categories/${product.category._id}`} />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
