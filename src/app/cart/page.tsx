import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Common";
import CartView from "@/components/cart/CartView";
import { getCart } from "@/services/user";

export const metadata: Metadata = { title: "Shopping cart" };

// Protected by middleware. The cart is read on the server with the token from the NextAuth cookie.
export default async function CartPage() {
  const cart = await getCart();
  return (
    <>
      <PageHeader title="Shopping cart" subtitle={`${cart.numOfCartItems} items in your cart`} />
      <div className="container-x py-8">
        <CartView initialCart={cart} />
      </div>
    </>
  );
}
