import Link from "next/link";
import { FiFacebook, FiInstagram, FiMail, FiMapPin, FiPhone, FiTwitter } from "react-icons/fi";
import Logo from "@/components/ui/Logo";
import NewsletterForm from "@/components/home/NewsletterForm";
import { getCategories } from "@/services/catalog";

// Server Component: the categories list is fetched (and cached) on the server.
export default async function Footer() {
  const categories = await getCategories().then((r) => r.data.slice(0, 6)).catch(() => []);

  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm leading-relaxed text-slate-400">
            Fresh groceries, electronics and fashion delivered to your door. Shop thousands of products at the best prices.
          </p>
          <div className="flex gap-3">
            {[FiFacebook, FiTwitter, FiInstagram].map((Icon, i) => (
              <span key={i} className="grid h-9 w-9 place-items-center rounded-full bg-slate-800 text-slate-300">
                <Icon />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Categories</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c._id}>
                <Link href={`/categories/${c._id}`} className="hover:text-green-400">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-white">Quick links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/products" className="hover:text-green-400">All products</Link></li>
            <li><Link href="/brands" className="hover:text-green-400">Brands</Link></li>
            <li><Link href="/cart" className="hover:text-green-400">My cart</Link></li>
            <li><Link href="/wishlist" className="hover:text-green-400">Wishlist</Link></li>
            <li><Link href="/allorders" className="hover:text-green-400">My orders</Link></li>
            <li><Link href="/profile" className="hover:text-green-400">My account</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-white">Stay in touch</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><FiMapPin className="text-green-400" /> Cairo, Egypt</li>
            <li className="flex items-center gap-2"><FiPhone className="text-green-400" /> +20 100 000 0000</li>
            <li className="flex items-center gap-2"><FiMail className="text-green-400" /> support@freshcart.com</li>
          </ul>
          <NewsletterForm dark />
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} FreshCart. Built with Next.js, TypeScript and NextAuth.
      </div>
    </footer>
  );
}
