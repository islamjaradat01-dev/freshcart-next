"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { filtersSchema, type FiltersInput } from "@/lib/schemas";
import type { Brand, Category } from "@/types";

interface Props {
  categories: Category[];
  brands: Brand[];
  defaults: FiltersInput;
}

/** React Hook Form + Zod: the filters are validated, then written to the URL so the Server Component re-renders. */
export default function FiltersForm({ categories, brands, defaults }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FiltersInput>({ resolver: zodResolver(filtersSchema), defaultValues: defaults });

  const onSubmit = (values: FiltersInput) => {
    const params = new URLSearchParams();
    if (values.keyword) params.set("keyword", values.keyword);
    values.categories.forEach((id) => params.append("category", id));
    if (values.brand) params.set("brand", values.brand);
    if (values.min) params.set("min", values.min);
    if (values.max) params.set("max", values.max);
    const sort = searchParams.get("sort");
    if (sort) params.set("sort", sort);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const clear = () => {
    reset({ keyword: "", categories: [], brand: "", min: "", max: "" });
    router.push(pathname);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-6 p-5">
      <div>
        <label htmlFor="keyword" className="label">Keyword</label>
        <input id="keyword" {...register("keyword")} className={`input ${errors.keyword ? "input-error" : ""}`} placeholder="e.g. shirt, phone..." />
        {errors.keyword && <p className="field-error">{errors.keyword.message}</p>}
      </div>

      <fieldset>
        <legend className="label">Categories</legend>
        <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
          {categories.map((c) => (
            <label key={c._id} className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" value={c._id} {...register("categories")} className="h-4 w-4 accent-green-600" />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="brand" className="label">Brand</label>
        <select id="brand" {...register("brand")} className="input">
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b._id} value={b._id}>{b.name}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="label">Price (EGP)</legend>
        <div className="grid grid-cols-2 gap-2">
          <input inputMode="decimal" {...register("min")} className={`input ${errors.min ? "input-error" : ""}`} placeholder="Min" aria-label="Minimum price" />
          <input inputMode="decimal" {...register("max")} className={`input ${errors.max ? "input-error" : ""}`} placeholder="Max" aria-label="Maximum price" />
        </div>
        {(errors.min || errors.max) && <p className="field-error">{errors.min?.message ?? errors.max?.message}</p>}
      </fieldset>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={clear} className="btn-ghost">Clear</button>
        <button type="submit" className="btn-primary">Apply</button>
      </div>
    </form>
  );
}
