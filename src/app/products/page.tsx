import type { Metadata } from "next";
import Link from "next/link";
import { FiFilter } from "react-icons/fi";
import { PageHeader } from "@/components/ui/Common";
import ProductGrid from "@/components/ui/ProductGrid";
import Pagination from "@/components/ui/Pagination";
import SortSelect from "@/components/ui/SortSelect";
import { getProducts } from "@/services/catalog";
import { param, type SearchParams } from "@/lib/utils";

export const metadata: Metadata = { title: "All products" };

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const page = Math.max(1, Number(param(query.page)) || 1);
  const sort = param(query.sort);

  // Pagination and sorting are done by the API (?page=&limit=&sort=).
  const { data: products, metadata, results } = await getProducts({ page, limit: 20, sort: sort || undefined });

  return (
    <>
      <PageHeader title="All products" subtitle="Browse our full catalog." />
      <div className="container-x py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            Page {metadata.currentPage} of {metadata.numberOfPages} · {results} products
          </p>
          <div className="flex items-center gap-3">
            <Link href="/search" className="btn-ghost py-2"><FiFilter /> Filters</Link>
            <SortSelect />
          </div>
        </div>
        <ProductGrid products={products} />
        <Pagination currentPage={metadata.currentPage} numberOfPages={metadata.numberOfPages} basePath="/products" query={query} />
      </div>
    </>
  );
}
