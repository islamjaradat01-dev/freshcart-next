import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface PaginationProps {
  currentPage: number;
  numberOfPages: number;
  /** Path of the current page, e.g. "/products". */
  basePath: string;
  /** Current search params, so filters are kept when changing page. */
  query?: Record<string, string | string[] | undefined>;
}

function pageHref(basePath: string, query: PaginationProps["query"], page: number) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (key === "page" || value === undefined) return;
    (Array.isArray(value) ? value : [value]).forEach((v) => params.append(key, v));
  });
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Server Component: plain links, so every page is rendered on the server and can be shared. */
export default function Pagination({ currentPage, numberOfPages, basePath, query }: PaginationProps) {
  if (numberOfPages <= 1) return null;
  const pages = Array.from({ length: numberOfPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === numberOfPages || Math.abs(p - currentPage) <= 1
  );

  const base = "grid h-10 min-w-10 place-items-center rounded-lg border px-3 text-sm font-medium transition";

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      {currentPage > 1 ? (
        <Link href={pageHref(basePath, query, currentPage - 1)} className={`${base} border-gray-200 hover:border-green-500`} aria-label="Previous page">
          <FiChevronLeft />
        </Link>
      ) : (
        <span className={`${base} border-gray-100 text-gray-300`}><FiChevronLeft /></span>
      )}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span className="text-gray-400">…</span>}
          <Link
            href={pageHref(basePath, query, p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={`${base} ${p === currentPage ? "border-green-600 bg-green-600 text-white" : "border-gray-200 hover:border-green-500"}`}
          >
            {p}
          </Link>
        </span>
      ))}
      {currentPage < numberOfPages ? (
        <Link href={pageHref(basePath, query, currentPage + 1)} className={`${base} border-gray-200 hover:border-green-500`} aria-label="Next page">
          <FiChevronRight />
        </Link>
      ) : (
        <span className={`${base} border-gray-100 text-gray-300`}><FiChevronRight /></span>
      )}
    </nav>
  );
}
