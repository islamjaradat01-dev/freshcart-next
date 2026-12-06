import Image from "next/image";
import Link from "next/link";
import HeroSlider, { type HeroSlide } from "@/components/home/HeroSlider";
import CategorySlider from "@/components/home/CategorySlider";
import FeaturesStrip from "@/components/home/FeaturesStrip";
import NewsletterForm from "@/components/home/NewsletterForm";
import ProductGrid from "@/components/ui/ProductGrid";
import { SectionTitle } from "@/components/ui/Common";
import { getBrands, getCategories, getProducts } from "@/services/catalog";

// Server Component: all data is fetched on the server in parallel, then streamed as HTML.
export default async function HomePage() {
  const [categories, featured, bestSellers, brands] = await Promise.all([
    getCategories().then((r) => r.data).catch(() => []),
    getProducts({ limit: 10 }).then((r) => r.data).catch(() => []),
    getProducts({ limit: 5, sort: "-sold" }).then((r) => r.data).catch(() => []),
    getBrands({ limit: 12 }).then((r) => r.data).catch(() => []),
  ]);

  const pick = (i: number) => featured[i]?.imageCover ?? categories[i]?.image ?? "";
  const slides: HeroSlide[] = [
    { title: "Fresh deals every single day", subtitle: "Groceries, electronics and fashion with up to 40% off.", image: pick(0), href: "/products", cta: "Shop now", tone: "from-green-600 to-emerald-500" },
    { title: "Top brands you love", subtitle: "Discover products from the best brands in one place.", image: pick(3), href: "/brands", cta: "Browse brands", tone: "from-emerald-700 to-teal-500" },
    { title: "Free delivery over 500 EGP", subtitle: "Pay online with your card or cash on delivery.", image: pick(6), href: "/categories", cta: "Explore categories", tone: "from-teal-700 to-green-500" },
  ];

  return (
    <div className="container-x space-y-14 py-8">
      <HeroSlider slides={slides} />
      <FeaturesStrip />

      {categories.length > 0 && (
        <section>
          <SectionTitle title="Shop by" highlight="category" href="/categories" />
          <CategorySlider categories={categories} />
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/search?sort=-ratingsAverage" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-8 text-white">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Top rated</p>
          <h3 className="mt-1 text-2xl font-bold">Customers&apos; favourites</h3>
          <span className="mt-4 inline-block font-semibold underline-offset-4 group-hover:underline">See the list →</span>
        </Link>
        <Link href="/products?sort=price" className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 p-8 text-white">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/80">Budget picks</p>
          <h3 className="mt-1 text-2xl font-bold">Great prices, great quality</h3>
          <span className="mt-4 inline-block font-semibold underline-offset-4 group-hover:underline">Shop the deals →</span>
        </Link>
      </section>

      <section>
        <SectionTitle title="Featured" highlight="products" href="/products" />
        <ProductGrid products={featured} />
      </section>

      {bestSellers.length > 0 && (
        <section>
          <SectionTitle title="Best" highlight="sellers" href="/products?sort=-sold" />
          <ProductGrid products={bestSellers} />
        </section>
      )}

      {brands.length > 0 && (
        <section>
          <SectionTitle title="Popular" highlight="brands" href="/brands" />
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {brands.map((b) => (
              <Link key={b._id} href={`/brands/${b._id}`} className="card relative block aspect-[3/2] transition hover:shadow-md" aria-label={b.name}>
                <Image src={b.image} alt={b.name} fill sizes="(max-width: 640px) 33vw, 16vw" className="object-contain p-2" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-2xl bg-green-50 px-6 py-10 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Get fresh deals in your inbox</h2>
        <p className="mt-2 text-gray-600">Subscribe to our newsletter and never miss an offer.</p>
        <div className="mx-auto mt-6 max-w-md">
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
