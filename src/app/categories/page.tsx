import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/Common";
import { getCategories } from "@/services/catalog";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const { data: categories } = await getCategories();
  return (
    <>
      <PageHeader title="Categories" subtitle={`${categories.length} categories to explore`} />
      <div className="container-x grid grid-cols-2 gap-5 py-8 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link key={c._id} href={`/categories/${c._id}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="relative aspect-[4/5] bg-gray-50">
              <Image src={c.image} alt={c.name} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-300 group-hover:scale-105" />
            </div>
            <p className="p-4 text-center font-semibold text-gray-800 group-hover:text-green-700">{c.name}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
