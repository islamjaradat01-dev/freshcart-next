"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiChevronDown, FiHeart, FiLogOut, FiMenu, FiPackage, FiSearch, FiShoppingCart, FiUser, FiX } from "react-icons/fi";
import Logo from "@/components/ui/Logo";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { searchSchema, type SearchInput } from "@/lib/schemas";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
];

function SearchBox({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const { register, handleSubmit } = useForm<SearchInput>({
    resolver: zodResolver(searchSchema),
    defaultValues: { keyword: "" },
  });

  const onSubmit = ({ keyword }: SearchInput) => {
    router.push(keyword ? `/search?keyword=${encodeURIComponent(keyword)}` : "/search");
    onDone?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="relative w-full" role="search">
      <input {...register("keyword")} className="input pr-11" placeholder="Search for products, brands..." aria-label="Search" />
      <button type="submit" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-gray-500 hover:text-green-600" aria-label="Search">
        <FiSearch />
      </button>
    </form>
  );
}

function CountBadge({ value }: { value: number }) {
  if (!value) return null;
  return (
    <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-green-600 px-1 text-[11px] font-bold text-white">
      {value > 99 ? "99+" : value}
    </span>
  );
}

export default function Navbar() {
  const { data: session, status } = useSession();
  const { count } = useCart();
  const { ids } = useWishlist();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const firstName = session?.user.name?.split(" ")[0];

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="bg-green-700 py-1.5 text-center text-xs text-white">
        Free delivery on orders over 500 EGP · Pay online or cash on delivery
      </div>

      <div className="container-x flex h-16 items-center gap-4">
        <Logo />

        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(link.href) ? "bg-green-50 text-green-700" : "text-gray-600 hover:text-green-700"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mx-4 hidden max-w-md flex-1 xl:block">
          <SearchBox />
        </div>

        <div className="ml-auto flex items-center gap-5">
          <Link href="/wishlist" className="relative text-gray-600 hover:text-green-600" aria-label="Wishlist">
            <FiHeart className="h-6 w-6" />
            {session && <CountBadge value={ids.length} />}
          </Link>
          <Link href="/cart" className="relative text-gray-600 hover:text-green-600" aria-label="Cart">
            <FiShoppingCart className="h-6 w-6" />
            {session && <CountBadge value={count} />}
          </Link>

          {status === "loading" ? (
            <span className="hidden h-9 w-24 animate-pulse rounded-lg bg-gray-100 sm:block" />
          ) : session ? (
            <div className="relative hidden sm:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                aria-expanded={menuOpen}
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-green-100 font-bold text-green-700">
                  {firstName?.[0]?.toUpperCase() ?? "U"}
                </span>
                <span className="max-w-24 truncate">{firstName}</span>
                <FiChevronDown />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
                  <p className="truncate border-b border-gray-100 px-4 py-2 text-xs text-gray-500">{session.user.email}</p>
                  <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50">
                    <FiUser /> My profile
                  </Link>
                  <Link href="/allorders" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50">
                    <FiPackage /> My orders
                  </Link>
                  <Link href="/wishlist" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50">
                    <FiHeart /> Wishlist
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <FiLogOut /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn-ghost px-4 py-2">Login</Link>
              <Link href="/register" className="btn-primary px-4 py-2">Register</Link>
            </div>
          )}

          <button
            type="button"
            className="text-gray-700 xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white xl:hidden">
          <div className="container-x space-y-3 py-4">
            <SearchBox onDone={() => setMobileOpen(false)} />
            <nav className="grid gap-1 lg:hidden">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${isActive(link.href) ? "bg-green-50 text-green-700" : "text-gray-700"}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="border-t border-gray-100 pt-3">
              {session ? (
                <div className="grid gap-1 text-sm">
                  <p className="px-3 pb-1 text-xs text-gray-500">Signed in as {session.user.name}</p>
                  <Link href="/profile" className="rounded-lg px-3 py-2 hover:bg-gray-50">My profile</Link>
                  <Link href="/allorders" className="rounded-lg px-3 py-2 hover:bg-gray-50">My orders</Link>
                  <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" className="btn-ghost">Login</Link>
                  <Link href="/register" className="btn-primary">Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
