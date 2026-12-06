import { apiFetch, buildQuery } from "@/lib/api";
import type { Brand, Category, ListResponse, Product, Review, Subcategory } from "@/types";

// Public catalog data, fetched in Server Components and cached by Next.js for 5 minutes.
const CACHE = { next: { revalidate: 300 } };

export type ProductQuery = {
  page?: number;
  limit?: number;
  sort?: string;
  brand?: string;
  "category[in]"?: string[] | string;
  "price[gte]"?: string;
  "price[lte]"?: string;
};

export const getProducts = (params: ProductQuery = {}) =>
  apiFetch<ListResponse<Product>>(`/products${buildQuery(params)}`, CACHE);

export async function getProduct(id: string) {
  try {
    const res = await apiFetch<{ data: Product }>(`/products/${id}`, CACHE);
    return res.data;
  } catch {
    return null;
  }
}

export const getCategories = () => apiFetch<ListResponse<Category>>("/categories", CACHE);

export async function getCategory(id: string) {
  try {
    const res = await apiFetch<{ data: Category }>(`/categories/${id}`, CACHE);
    return res.data;
  } catch {
    return null;
  }
}

/**
 * The nested endpoint does not always filter by category, so the result is filtered here,
 * falling back to the full subcategories list when the nested call returns none for this id.
 */
export async function getCategorySubcategories(id: string) {
  const belongs = (s: Subcategory) => s.category === id;
  const nested = await apiFetch<{ data: Subcategory[] }>(`/categories/${id}/subcategories`, CACHE).catch(() => ({ data: [] }));
  const own = nested.data.filter(belongs);
  if (own.length) return own;
  const all = await apiFetch<{ data: Subcategory[] }>("/subcategories?limit=500", CACHE).catch(() => ({ data: [] }));
  return all.data.filter(belongs);
}

export const getBrands = (params: { page?: number; limit?: number } = {}) =>
  apiFetch<ListResponse<Brand>>(`/brands${buildQuery(params)}`, CACHE);

export async function getBrand(id: string) {
  try {
    const res = await apiFetch<{ data: Brand }>(`/brands/${id}`, CACHE);
    return res.data;
  } catch {
    return null;
  }
}

export async function getProductReviews(productId: string) {
  try {
    const res = await apiFetch<{ data: Review[] }>(`/products/${productId}/reviews`, { cache: "no-store" });
    return res.data ?? [];
  } catch {
    return [];
  }
}
