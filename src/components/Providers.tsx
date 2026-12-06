"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";

interface ProvidersProps {
  session: Session | null;
  cartCount: number;
  wishlistIds: string[];
  children: React.ReactNode;
}

/** Client-side providers. The root layout (a Server Component) fetches the initial values. */
export default function Providers({ session, cartCount, wishlistIds, children }: ProvidersProps) {
  return (
    <SessionProvider session={session}>
      <CartProvider initialCount={cartCount}>
        <WishlistProvider initialIds={wishlistIds}>
          {children}
          <Toaster position="top-center" toastOptions={{ duration: 2500 }} />
        </WishlistProvider>
      </CartProvider>
    </SessionProvider>
  );
}
