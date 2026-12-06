import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui/Common";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { getAddresses, getCart } from "@/services/user";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [cart, addresses] = await Promise.all([getCart(), getAddresses()]);
  if (!cart.cartId || !cart.products.length) redirect("/cart");

  return (
    <>
      <PageHeader title="Checkout" crumbs={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <div className="container-x py-8">
        <CheckoutForm cart={cart} addresses={addresses} />
      </div>
    </>
  );
}
