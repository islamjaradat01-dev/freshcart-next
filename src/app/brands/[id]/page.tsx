import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/Common";
import ProductGrid from "@/components/ui/ProductGrid";
import Pagination from "@/components/ui/Pagination";
import SortSelect from "@/components/ui/SortSelect";
import { getBrand, getProducts } from "@/services/catalog";
import { param, type SearchParams } from "@/lib/utils";

type Props = { params: Promise<{ id: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await getBrand((await params).id);
  return { title: brand?.name ?? "Brand not found" };
}

export default async function BrandDetailsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number(param(query.page)) || 1);
  const sort = param(query.sort);

  const brand = await getBrand(id);
  if (!brand) notFound();

  const { data: products, metadata, results } = await getProducts({ brand: id, page, limit: 20, sort: sort || undefined });

  return (
    <>
      <section className="border-b border-green-100 bg-gradient-to-r from-green-50 to-emerald-50">
        <div className="container-x flex items-center gap-6 py-8">
          <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-2xl bg-white shadow">
            <Image src={brand.image} alt={brand.name} fill sizes="144px" className="object-contain p-2" />
          </div>
          <div className="space-y-2">
            <Breadcrumb items={[{ label: "Brands", href: "/brands" }, { label: brand.name }]} />
            <h1 className="text-3xl font-bold text-gray-900">{brand.name}</h1>
            <p className="text-sm text-gray-600">{results} products</p>
          </div>
        </div>
      </section>
      <div className="container-x space-y-6 py-8">
        <div className="flex justify-end"><SortSelect /></div>
        <ProductGrid products={products} />
        <Pagination currentPage={metadata.currentPage} numberOfPages={metadata.numberOfPages} basePath={`/brands/${id}`} query={query} />
      </div>
    </>
  );
}
