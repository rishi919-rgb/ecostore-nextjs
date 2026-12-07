"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { Truck } from "lucide-react";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { calculateOrderTotals, formatCurrency } from "@/lib/pricing";

export default function CheckoutFormClient({
  defaultName = "",
}: {
  defaultName?: string;
}) {
  const { data: session } = useSession();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const ownerUserId = useCartStore((s) => s.ownerUserId);
  const setOwnerUserId = useCartStore((s) => s.setOwnerUserId);
  const setItems = useCartStore((s) => s.setItems);

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  if (!hasHydrated) {
    return <div className="h-72 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const { subtotal, shippingFee, total } = calculateOrderTotals(items);

  const onSubmit = async (data: ShippingAddressInput) => {
    setServerError("");

    // Ensure guest cart items are merged to DB before server-side order creation
    if (session?.user?.id && ownerUserId !== session.user.id) {
      const syncRes = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "merge",
          items: items.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      });
      if (syncRes.ok) {
        const syncedData = await syncRes.json();
        if (Array.isArray(syncedData.items)) {
          setItems(syncedData.items);
        }
        setOwnerUserId(session.user.id);
      }
    }

    const result = await placeOrderAction(data);
    if (result && !result.success) {
      setServerError(result.message);
      if (result.fieldErrors) {
        for (const [key, messages] of Object.entries(result.fieldErrors)) {
          if (messages && messages[0]) {
            setError(key as keyof ShippingAddressInput, {
              message: messages[0],
            });
          }
        }
      }
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Shipping Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your delivery details below
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              {...register("fullName")}
              aria-describedby="checkout-fullName-error"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.fullName && (
              <p
                id="checkout-fullName-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              {...register("phone")}
              aria-describedby="checkout-phone-error"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.phone && (
              <p
                id="checkout-phone-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-addressLine"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Address Line
          </label>
          <input
            id="checkout-addressLine"
            type="text"
            {...register("addressLine")}
            aria-describedby="checkout-addressLine-error"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          {errors.addressLine && (
            <p
              id="checkout-addressLine-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="checkout-city"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-describedby="checkout-city-error"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.city && (
              <p
                id="checkout-city-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-describedby="checkout-state-error"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.state && (
              <p
                id="checkout-state-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Pincode / ZIP
            </label>
            <input
              id="checkout-pincode"
              type="text"
              {...register("pincode")}
              aria-describedby="checkout-pincode-error"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            {errors.pincode && (
              <p
                id="checkout-pincode-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        {/* Payment Method */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                Payment Method: Cash on Delivery (COD)
              </p>
              <p className="text-xs text-emerald-700">
                Pay with cash when your order is delivered.
              </p>
            </div>
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {serverError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSubmitting ? "Placing Order..." : "Place Order (Cash on Delivery)"}
        </button>
      </form>

      {/* Summary */}
      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">
                  {item.name}
                </p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-semibold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping Fee</span>
            <span>
              {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
