import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Common";
import ProductGrid from "@/components/ui/ProductGrid";
import Pagination from "@/components/ui/Pagination";
import SortSelect from "@/components/ui/SortSelect";
import FiltersForm from "@/components/products/FiltersForm";
import { getBrands, getCategories, getProducts } from "@/services/catalog";
import { filtersSchema } from "@/lib/schemas";
import { param, type SearchParams } from "@/lib/utils";
import type { Product } from "@/types";

export const metadata: Metadata = { title: "Search products" };

const PAGE_SIZE = 20;

const finalPrice = (p: Product) => p.priceAfterDiscount ?? p.price;

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const rawCategories = query.category;

  // Validate the URL with the same Zod schema the form uses; bad values fall back to "no filter".
  const parsed = filtersSchema.safeParse({
    keyword: param(query.keyword),
    categories: Array.isArray(rawCategories) ? rawCategories : rawCategories ? [rawCategories] : [],
    brand: param(query.brand),
    min: param(query.min),
    max: param(query.max),
  });
  const filters = parsed.success ? parsed.data : { keyword: "", categories: [], brand: "", min: "", max: "" };
  const sort = param(query.sort);
  const page = Math.max(1, Number(param(query.page)) || 1);

  const [{ data: all }, categories, brands] = await Promise.all([
    // Category/brand/sort filters are sent to the API...
    getProducts({
      limit: 200,
      sort: sort || undefined,
      "category[in]": filters.categories,
      brand: filters.brand || undefined,
    }),
    getCategories().then((r) => r.data).catch(() => []),
    getBrands({ limit: 100 }).then((r) => r.data).catch(() => []),
  ]);

  // ...but the API's keyword filter does not work, and its price filter ignores discounts,
  // so keyword and price (after discount) are matched here on the server.
  const keyword = filters.keyword.toLowerCase();
  const matched = all.filter((p) => {
    if (keyword && ![p.title, p.description, p.category?.name, p.brand?.name].some((t) => t?.toLowerCase().includes(keyword))) return false;
    const price = finalPrice(p);
    if (filters.min && price < Number(filters.min)) return false;
    if (filters.max && price > Number(filters.max)) return false;
    return true;
  });

  const numberOfPages = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
  const current = Math.min(page, numberOfPages);
  const products = matched.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      <PageHeader
        title={filters.keyword ? `Results for "${filters.keyword}"` : "Search products"}
        subtitle="Filter by category, brand and price."
        crumbs={[{ label: "Products", href: "/products" }, { label: "Search" }]}
      />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[280px_1fr]">
        <aside>
          {/* key forces a fresh form when the URL changes (e.g. a new search from the navbar) */}
          <FiltersForm key={JSON.stringify(filters)} categories={categories} brands={brands} defaults={filters} />
        </aside>
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-600">{matched.length} products found</p>
            <SortSelect />
          </div>
          <ProductGrid products={products} cols="lg:grid-cols-3 xl:grid-cols-4" />
          <Pagination currentPage={current} numberOfPages={numberOfPages} basePath="/search" query={query} />
        </div>
      </div>
    </>
  );
}
