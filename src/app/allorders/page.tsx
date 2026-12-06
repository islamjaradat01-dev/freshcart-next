import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { FiPackage } from "react-icons/fi";
import { authOptions } from "@/auth";
import { EmptyState, PageHeader } from "@/components/ui/Common";
import { getUserOrders } from "@/services/user";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

export const metadata: Metadata = { title: "My orders" };

function Badge({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ok ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
      {ok ? yes : no}
    </span>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <article className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4 text-sm">
        <div>
          <p className="font-bold text-gray-900">Order #{order.id}</p>
          <p className="text-gray-500">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-semibold text-gray-700">
            {order.paymentMethodType === "card" ? "Card" : "Cash"}
          </span>
          <Badge ok={order.isPaid} yes="Paid" no="Not paid" />
          <Badge ok={order.isDelivered} yes="Delivered" no="On the way" />
        </div>
      </header>
      <ul className="divide-y divide-gray-100">
        {order.cartItems.map((item) => (
          <li key={item._id} className="flex items-center gap-4 px-5 py-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-50">
              <Image src={item.product.imageCover} alt="" fill sizes="64px" className="object-contain p-1" />
            </div>
            <div className="flex-1 text-sm">
              <Link href={`/products/${item.product._id}`} className="line-clamp-1 font-medium text-gray-900 hover:text-green-700">{item.product.title}</Link>
              <p className="text-gray-500">{item.count} × {formatPrice(item.price)}</p>
            </div>
          </li>
        ))}
      </ul>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-5 py-4 text-sm">
        <p className="text-gray-600">
          {order.shippingAddress ? `${order.shippingAddress.details}, ${order.shippingAddress.city} · ${order.shippingAddress.phone}` : "No address"}
        </p>
        <p className="text-base font-bold text-gray-900">Total: {formatPrice(order.totalOrderPrice)}</p>
      </footer>
    </article>
  );
}

export default async function OrdersPage() {
  // The user's id lives in the NextAuth session (decoded from the API token in authorize()).
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/allorders");
  const orders = await getUserOrders(session.user.id).catch(() => []);

  return (
    <>
      <PageHeader title="My orders" subtitle={`${orders.length} orders`} />
      <div className="container-x space-y-6 py-8">
        {orders.length === 0 ? (
          <EmptyState icon={<FiPackage />} title="No orders yet" description="When you place an order it will show up here." action={{ href: "/products", label: "Start shopping" }} />
        ) : (
          orders.map((order) => <OrderCard key={order._id} order={order} />)
        )}
      </div>
    </>
  );
}
