export const FREE_SHIPPING_THRESHOLD = 500;

export const formatPrice = (value?: number) => `${Number(value ?? 0).toLocaleString("en-US")} EGP`;

export const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

export const discountPercent = (price: number, priceAfterDiscount?: number) =>
  priceAfterDiscount && priceAfterDiscount < price ? Math.round(((price - priceAfterDiscount) / price) * 100) : 0;

/** Reads a search param that may arrive as string | string[] | undefined. */
export const param = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
