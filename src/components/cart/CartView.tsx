"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiShoppingBag, FiTrash2, FiTruck } from "react-icons/fi";
import toast from "react-hot-toast";
import QuantityStepper from "@/components/ui/QuantityStepper";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { EmptyState, Spinner } from "@/components/ui/Common";
import { useCart } from "@/context/CartContext";
import { applyCouponAction, clearCartAction, removeCartItemAction, updateCartItemAction } from "@/actions/cart.actions";
import { couponSchema, type CouponInput } from "@/lib/schemas";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/utils";
import type { ActionResult, Cart } from "@/types";

function CouponForm({ onApplied }: { onApplied: (cart: Cart) => void }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CouponInput>({ resolver: zodResolver(couponSchema), defaultValues: { couponName: "" } });

  const onSubmit = async ({ couponName }: CouponInput) => {
    const result = await applyCouponAction(couponName);
    if (!result.ok) {
      setError("couponName", { message: result.message });
      return;
    }
    toast.success(result.message ?? "Coupon applied");
    onApplied(result.data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="couponName" className="label">Coupon code</label>
      <div className="flex gap-2">
        <input id="couponName" {...register("couponName")} className={`input ${errors.couponName ? "input-error" : ""}`} placeholder="Enter code" />
        <button type="submit" className="btn-outline shrink-0" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "Apply"}
        </button>
      </div>
      {errors.couponName && <p className="field-error">{errors.couponName.message}</p>}
    </form>
  );
}

export default function CartView({ initialCart }: { initialCart: Cart }) {
  const [cart, setCart] = useState(initialCart);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, startClear] = useTransition();
  const { setCount } = useCart();

  /** Every cart Server Action returns the updated cart; keep the page and the navbar badge in sync. */
  const apply = (result: ActionResult<Cart>) => {
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setCart(result.data);
    setCount(result.data.numOfCartItems);
    if (result.message) toast.success(result.message);
  };

  const changeCount = async (productId: string, count: number) => {
    setBusyId(productId);
    apply(await updateCartItemAction(productId, count));
    setBusyId(null);
  };

  const remove = async (productId: string) => {
    setBusyId(productId);
    apply(await removeCartItemAction(productId));
    setBusyId(null);
  };

  const clear = () =>
    startClear(async () => {
      apply(await clearCartAction());
      setConfirmClear(false);
    });

  if (!cart.products.length) {
    return <EmptyState icon={<FiShoppingBag />} title="Your cart is empty" description="Looks like you have not added anything yet." action={{ href: "/products", label: "Start shopping" }} />;
  }

  const subtotal = cart.products.reduce((sum, item) => sum + item.price * item.count, 0);
  const discount = Math.max(0, subtotal - cart.totalCartPrice);
  const remaining = FREE_SHIPPING_THRESHOLD - cart.totalCartPrice;
  const progress = Math.min(100, (cart.totalCartPrice / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="card p-4">
          <p className="flex items-center gap-2 text-sm text-gray-700">
            <FiTruck className="text-green-600" />
            {remaining > 0 ? (
              <>Add <strong>{formatPrice(remaining)}</strong> more to get free delivery</>
            ) : (
              <strong className="text-green-700">You qualify for free delivery!</strong>
            )}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-green-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <ul className="card divide-y divide-gray-100">
          {cart.products.map((item) => (
            <li key={item._id} className={`flex gap-4 p-4 ${busyId === item.product._id ? "opacity-60" : ""}`}>
              <Link href={`/products/${item.product._id}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                <Image src={item.product.imageCover} alt={item.product.title} fill sizes="96px" className="object-contain p-1" />
              </Link>
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <Link href={`/products/${item.product._id}`} className="line-clamp-2 font-semibold text-gray-900 hover:text-green-700">{item.product.title}</Link>
                  <p className="text-xs text-gray-500">{item.product.category?.name}</p>
                  <p className="text-sm font-semibold text-green-700">{formatPrice(item.price)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <QuantityStepper value={item.count} onChange={(v) => changeCount(item.product._id, v)} disabled={busyId === item.product._id} max={item.product.quantity || 99} />
                  <p className="w-24 text-right font-bold text-gray-900">{formatPrice(item.price * item.count)}</p>
                  <button type="button" onClick={() => remove(item.product._id)} disabled={busyId === item.product._id} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label={`Remove ${item.product.title}`}>
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex justify-between">
          <Link href="/products" className="btn-ghost">Continue shopping</Link>
          <button type="button" onClick={() => setConfirmClear(true)} className="btn border border-red-200 text-red-600 hover:bg-red-50">
            <FiTrash2 /> Clear cart
          </button>
        </div>
      </div>

      <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-28">
        <h2 className="text-lg font-bold text-gray-900">Order summary</h2>
        <CouponForm onApplied={(c) => setCart(c)} />
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-gray-600">Subtotal ({cart.numOfCartItems} items)</dt><dd>{formatPrice(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-green-700"><dt>Discount</dt><dd>-{formatPrice(discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-gray-600">Delivery</dt><dd>{remaining > 0 ? "Calculated at checkout" : "Free"}</dd></div>
          <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold"><dt>Total</dt><dd>{formatPrice(cart.totalCartPrice)}</dd></div>
        </dl>
        <Link href="/checkout" className="btn-primary w-full py-3">Proceed to checkout</Link>
      </aside>

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        message="All items will be removed from your cart."
        confirmLabel="Clear cart"
        loading={clearing}
        onConfirm={clear}
        onClose={() => setConfirmClear(false)}
      />
    </div>
  );
}
