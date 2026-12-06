import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getCart, getWishlist } from "@/services/user";
import Providers from "@/components/Providers";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "FreshCart - Fresh groceries delivered", template: "%s | FreshCart" },
  description: "FreshCart: shop products, brands and categories with a cart, wishlist and online payment.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Server Component: read the session and the user's cart/wishlist once, then hand them to the client providers.
  const session = await getServerSession(authOptions);
  const [cart, wishlist] = session ? await Promise.all([getCart(), getWishlist()]) : [null, []];

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <Providers
          session={session}
          cartCount={cart?.numOfCartItems ?? 0}
          wishlistIds={wishlist.map((p) => p._id)}
        >
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
