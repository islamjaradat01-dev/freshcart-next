"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiCreditCard, FiDollarSign, FiLock } from "react-icons/fi";
import toast from "react-hot-toast";
import { Field, Spinner } from "@/components/ui/Common";
import { useCart } from "@/context/CartContext";
import { addAddressAction } from "@/actions/address.actions";
import { createCashOrderAction, createCheckoutSessionAction } from "@/actions/order.actions";
import { checkoutSchema, type CheckoutInput, type ShippingAddressInput } from "@/lib/schemas";
import { formatPrice } from "@/lib/utils";
import type { Address, Cart } from "@/types";

export default function CheckoutForm({ cart, addresses }: { cart: Cart; addresses: Address[] }) {
  const router = useRouter();
  const { setCount } = useCart();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      addressId: addresses[0]?._id ?? "new",
      details: "",
      phone: "",
      city: "",
      saveAddress: false,
      addressName: "",
      paymentMethod: "cash",
    },
  });

  const addressId = watch("addressId");
  const paymentMethod = watch("paymentMethod");
  const saveAddress = watch("saveAddress");
  const isNew = addressId === "new";

  const onSubmit = async (values: CheckoutInput) => {
    let shipping: ShippingAddressInput;
    if (isNew) {
      shipping = { details: values.details!, phone: values.phone!, city: values.city! };
      if (values.saveAddress) {
        const saved = await addAddressAction({ name: values.addressName || "Home", ...shipping });
        if (!saved.ok) toast.error(saved.message);
      }
    } else {
      const address = addresses.find((a) => a._id === values.addressId)!;
      shipping = { details: address.details, phone: address.phone, city: address.city };
    }

    if (values.paymentMethod === "cash") {
      const result = await createCashOrderAction(cart.cartId!, shipping);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message ?? "Order placed!");
      setCount(0);
      router.push("/allorders");
      router.refresh();
      return;
    }

    // Online: the Server Action creates a Stripe session; Stripe redirects back to /allorders when paid.
    const result = await createCheckoutSessionAction(cart.cartId!, shipping);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.loading("Redirecting to secure payment...");
    window.location.href = result.data.url;
  };

  const inputClass = (hasError: boolean) => `input ${hasError ? "input-error" : ""}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-6">
          <h2 className="text-lg font-bold text-gray-900">1. Shipping address</h2>
          <div className="grid gap-3">
            {addresses.map((a) => (
              <label key={a._id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${addressId === a._id ? "border-green-600 bg-green-50" : "border-gray-200"}`}>
                <input type="radio" value={a._id} {...register("addressId")} className="mt-1 accent-green-600" />
                <span className="text-sm">
                  <span className="block font-semibold text-gray-900">{a.name}</span>
                  <span className="block text-gray-600">{a.details}, {a.city}</span>
                  <span className="block text-gray-500">{a.phone}</span>
                </span>
              </label>
            ))}
            <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${isNew ? "border-green-600 bg-green-50" : "border-gray-200"}`}>
              <input type="radio" value="new" {...register("addressId")} className="accent-green-600" />
              <span className="text-sm font-semibold text-gray-900">Use a new address</span>
            </label>
          </div>

          {isNew && (
            <div className="grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Address details" htmlFor="details" error={errors.details?.message}>
                  <input id="details" {...register("details")} className={inputClass(!!errors.details)} placeholder="Street, building, apartment" />
                </Field>
              </div>
              <Field label="City" htmlFor="city" error={errors.city?.message}>
                <input id="city" {...register("city")} className={inputClass(!!errors.city)} placeholder="Cairo" />
              </Field>
              <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
                <input id="phone" type="tel" {...register("phone")} className={inputClass(!!errors.phone)} placeholder="01012345678" />
              </Field>
              <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
                <input type="checkbox" {...register("saveAddress")} className="h-4 w-4 accent-green-600" />
                Save this address to my account
              </label>
              {saveAddress && (
                <div className="sm:col-span-2">
                  <Field label="Address name" htmlFor="addressName" error={errors.addressName?.message}>
                    <input id="addressName" {...register("addressName")} className="input" placeholder="Home, Work..." />
                  </Field>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="text-lg font-bold text-gray-900">2. Payment method</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${paymentMethod === "cash" ? "border-green-600 bg-green-50" : "border-gray-200"}`}>
              <input type="radio" value="cash" {...register("paymentMethod")} className="accent-green-600" />
              <FiDollarSign className="h-5 w-5 text-green-600" />
              <span className="text-sm"><span className="block font-semibold">Cash on delivery</span><span className="text-gray-500">Pay when you receive it</span></span>
            </label>
            <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${paymentMethod === "online" ? "border-green-600 bg-green-50" : "border-gray-200"}`}>
              <input type="radio" value="online" {...register("paymentMethod")} className="accent-green-600" />
              <FiCreditCard className="h-5 w-5 text-green-600" />
              <span className="text-sm"><span className="block font-semibold">Pay online</span><span className="text-gray-500">Card payment with Stripe</span></span>
            </label>
          </div>
          {paymentMethod === "online" && (
            <p className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800">
              <FiLock /> You will be redirected to Stripe. Test card: 4242 4242 4242 4242, any future date, any CVC.
            </p>
          )}
        </section>
      </div>

      <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-28">
        <h2 className="text-lg font-bold text-gray-900">Your order</h2>
        <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {cart.products.map((item) => (
            <li key={item._id} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                <Image src={item.product.imageCover} alt="" fill sizes="56px" className="object-contain p-1" />
              </div>
              <div className="flex-1 text-sm">
                <p className="line-clamp-1 font-medium text-gray-900">{item.product.title}</p>
                <p className="text-gray-500">x{item.count}</p>
              </div>
              <p className="text-sm font-semibold">{formatPrice(item.price * item.count)}</p>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-gray-100 pt-4 text-base font-bold">
          <span>Total</span>
          <span>{formatPrice(cart.totalCartPrice)}</span>
        </div>
        <button type="submit" className="btn-primary w-full py-3" disabled={isSubmitting}>
          {isSubmitting && <Spinner className="h-4 w-4" />}
          {isSubmitting ? "Processing..." : paymentMethod === "cash" ? "Place order" : "Continue to payment"}
        </button>
      </aside>
    </form>
  );
}
