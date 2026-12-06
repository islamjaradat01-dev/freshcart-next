import { FiLock, FiTruck, FiShield } from "react-icons/fi";

// Route group layout: shared split screen for /login, /register and the password reset pages.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x py-10">
      <div className="card grid overflow-hidden lg:grid-cols-2">
        <aside className="hidden flex-col justify-between bg-gradient-to-br from-green-600 to-emerald-700 p-10 text-white lg:flex">
          <div>
            <h2 className="text-3xl font-bold leading-tight">Fresh products,<br />delivered to your door.</h2>
            <p className="mt-3 text-green-50">Join thousands of happy customers shopping on FreshCart every day.</p>
          </div>
          <ul className="space-y-4">
            <li className="flex items-center gap-3"><FiTruck className="h-6 w-6" /> Free delivery on orders over 500 EGP</li>
            <li className="flex items-center gap-3"><FiShield className="h-6 w-6" /> Secure online payments with Stripe</li>
            <li className="flex items-center gap-3"><FiLock className="h-6 w-6" /> Your account is protected with NextAuth</li>
          </ul>
        </aside>
        <div className="p-6 sm:p-10">{children}</div>
      </div>
    </div>
  );
}
