import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-gray-500">
      <Link href="/" className="hover:text-green-600">Home</Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1">
          <FiChevronRight className="h-3.5 w-3.5" />
          {item.href ? (
            <Link href={item.href} className="hover:text-green-600">{item.label}</Link>
          ) : (
            <span className="line-clamp-1 font-medium text-gray-800">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ title, subtitle, crumbs = [] }: { title: string; subtitle?: string; crumbs?: Crumb[] }) {
  return (
    <section className="border-b border-green-100 bg-gradient-to-r from-green-50 to-emerald-50">
      <div className="container-x space-y-2 py-8">
        <Breadcrumb items={crumbs.length ? crumbs : [{ label: title }]} />
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-gray-600">{subtitle}</p>}
      </div>
    </section>
  );
}

export function SectionTitle({ title, highlight, href, linkLabel = "View all" }: { title: string; highlight?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="flex items-center gap-3 text-2xl font-bold text-gray-900">
        <span className="h-7 w-1.5 shrink-0 rounded-full bg-green-600" />
        <span>
          {title} {highlight && <span className="text-green-600">{highlight}</span>}
        </span>
      </h2>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-green-700 hover:underline">
          {linkLabel} <FiChevronRight />
        </Link>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <div className="mb-4 grid h-20 w-20 place-items-center rounded-full bg-green-50 text-4xl text-green-600">{icon}</div>
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      {description && <p className="mt-2 text-gray-500">{description}</p>}
      {action && (
        <Link href={action.href} className="btn-primary mt-6">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} aria-hidden />;
}

export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
