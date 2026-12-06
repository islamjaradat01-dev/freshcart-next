import { FiPackage } from "react-icons/fi";
import ProductCard from "./ProductCard";
import { EmptyState } from "./Common";
import type { Product } from "@/types";

export default function ProductGrid({ products, cols = "lg:grid-cols-4 xl:grid-cols-5" }: { products: Product[]; cols?: string }) {
  if (!products.length) {
    return <EmptyState icon={<FiPackage />} title="No products found" description="Try changing the filters or search for something else." action={{ href: "/products", label: "Browse all products" }} />;
  }
  return (
    <div className={`grid grid-cols-2 gap-4 sm:grid-cols-3 ${cols}`}>
      {products.map((product, i) => (
        <ProductCard key={product._id} product={product} priority={i < 4} />
      ))}
    </div>
  );
}
