import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/Common";
import ProductGrid from "@/components/ui/ProductGrid";
import Pagination from "@/components/ui/Pagination";
import SortSelect from "@/components/ui/SortSelect";
import { getCategory, getCategorySubcategories, getProducts } from "@/services/catalog";
import { param, type SearchParams } from "@/lib/utils";

type Props = { params: Promise<{ id: string }>; searchParams: SearchParams };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory((await params).id);
  return { title: category?.name ?? "Category not found" };
}

export default async function CategoryDetailsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number(param(query.page)) || 1);
  const sort = param(query.sort);

  const category = await getCategory(id);
  if (!category) notFound();

  const [subcategories, { data: products, metadata, results }] = await Promise.all([
    getCategorySubcategories(id),
    getProducts({ "category[in]": id, page, limit: 20, sort: sort || undefined }),
  ]);

  return (
    <>
      <section className="border-b border-green-100 bg-gradient-to-r from-green-50 to-emerald-50">
        <div className="container-x flex items-center gap-6 py-8">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-white shadow">
            <Image src={category.image} alt={category.name} fill sizes="96px" className="object-cover" />
          </div>
          <div className="space-y-2">
            <Breadcrumb items={[{ label: "Categories", href: "/categories" }, { label: category.name }]} />
            <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
            <p className="text-sm text-gray-600">{results} products</p>
          </div>
        </div>
      </section>

      <div className="container-x space-y-8 py-8">
        {subcategories.length > 0 && (
          <div>
            <h2 className="mb-3 font-semibold text-gray-900">Subcategories</h2>
            <div className="flex flex-wrap gap-2">
              {subcategories.map((s) => (
                <span key={s._id} className="rounded-full border border-green-200 bg-white px-4 py-1.5 text-sm text-green-800">{s.name}</span>
              ))}
            </div>
          </div>
        )}
        <div className="flex justify-end"><SortSelect /></div>
        <ProductGrid products={products} />
        <Pagination currentPage={metadata.currentPage} numberOfPages={metadata.numberOfPages} basePath={`/categories/${id}`} query={query} />
      </div>
    </>
  );
}
