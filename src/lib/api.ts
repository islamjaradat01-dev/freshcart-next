export const API_URL = "https://ecommerce.routemisr.com/api/v1";
export const API_V2_URL = "https://ecommerce.routemisr.com/api/v2";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type ApiInit = Omit<RequestInit, "body"> & {
  /** The Route API expects the JWT in a header literally named "token" (not Bearer). */
  token?: string | null;
  body?: unknown;
};

/** Small fetch wrapper: JSON in/out, adds the token header, throws ApiError with the API's message. */
export async function apiFetch<T>(path: string, { token, body, headers, ...init }: ApiInit = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { token } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.message || data?.errors?.msg || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

/** Builds a query string; arrays are repeated (category[in]=a&category[in]=b). */
export function buildQuery(params: Record<string, string | number | string[] | undefined | null> = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) value.filter(Boolean).forEach((v) => search.append(key, v));
    else search.append(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function errorMessage(error: unknown, fallback = "Something went wrong, please try again") {
  return error instanceof Error && error.message ? error.message : fallback;
}
