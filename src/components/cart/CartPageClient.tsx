"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import {
  calculateOrderTotals,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/pricing";

export default function CartPageClient() {
  const router = useRouter();
  const { status } = useSession();
  const {
    items,
    hasHydrated,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCartActions();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore our catalog and add items to your cart to get started.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const { subtotal, shippingFee, total } = calculateOrderTotals(items);

  const handleCheckout = () => {
    if (status !== "authenticated") {
      router.push("/login?callbackUrl=/checkout");
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <button
          type="button"
          onClick={() => void clearCart()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${item.productId}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-semibold text-slate-900 hover:text-emerald-600"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-xs text-slate-500">
                  Variant: <span className="font-medium">{item.variant}</span>
                </p>
                <p className="mt-1 text-sm font-semibold text-emerald-700">
                  {formatCurrency(item.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-lg border border-slate-200">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      void decreaseQuantity(item.productId, item.variant)
                    }
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.stock}
                    onClick={() =>
                      void increaseQuantity(item.productId, item.variant)
                    }
                    aria-label={`Increase quantity of ${item.name}`}
                    className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="w-24 text-right font-bold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </div>

                <button
                  type="button"
                  onClick={() => void removeItem(item.productId, item.variant)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <div className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Fee</span>
              <span className="font-medium text-slate-900">
                {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
              </span>
            </div>
            {subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="text-xs text-emerald-700">
                Add {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} more for
                free shipping!
              </p>
            )}
          </div>

          <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            className="mt-6 w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Proceed to Checkout
          </button>

          {status !== "authenticated" && (
            <p className="mt-3 text-center text-xs text-slate-500">
              You will be asked to sign in before placing your order. Your cart
              items will be saved automatically.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
