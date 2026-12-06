import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/Common";
import Pagination from "@/components/ui/Pagination";
import { getBrands } from "@/services/catalog";
import { param, type SearchParams } from "@/lib/utils";

export const metadata: Metadata = { title: "Brands" };

export default async function BrandsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const page = Math.max(1, Number(param(query.page)) || 1);
  const { data: brands, metadata, results } = await getBrands({ page, limit: 24 });

  return (
    <>
      <PageHeader title="Brands" subtitle={`${results} brands available`} />
      <div className="container-x py-8">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {brands.map((b) => (
            <Link key={b._id} href={`/brands/${b._id}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="relative aspect-[3/2] bg-white">
                <Image src={b.image} alt={b.name} fill sizes="(max-width: 640px) 50vw, 16vw" className="object-contain p-3" />
              </div>
              <p className="border-t border-gray-100 p-3 text-center text-sm font-semibold text-gray-800 group-hover:text-green-700">{b.name}</p>
            </Link>
          ))}
        </div>
        <Pagination currentPage={metadata.currentPage} numberOfPages={metadata.numberOfPages} basePath="/brands" query={query} />
      </div>
    </>
  );
}
