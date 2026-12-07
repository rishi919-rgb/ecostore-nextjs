"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useHasHydrated } from "@/hooks/useHasHydrated";
import { formatCurrency } from "@/lib/pricing";
import type { ProductType } from "@/types/products";

export default function WishlistPageClient() {
  const hydrated = useHasHydrated();
  const productIds = useWishlistStore((s) => s.productIds);
  const removeFromWishlist = useWishlistStore((s) => s.removeFromWishlist);

  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || productIds.length === 0) {
      return;
    }

    let cancelled = false;
    fetch(`/api/products?ids=${encodeURIComponent(productIds.join(","))}&limit=50`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, productIds]);

  const visibleProducts = productIds.length === 0 ? [] : products;

  if (!hydrated || (productIds.length > 0 && loading && visibleProducts.length === 0)) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-64 animate-pulse rounded-xl bg-slate-200" />
        ))}
      </div>
    );
  }

  if (productIds.length === 0 || visibleProducts.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <Heart className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <h2 className="text-xl font-bold text-slate-900">
          Your wishlist is empty
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Save products you love by clicking the heart icon on any product card.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">
        My Wishlist ({visibleProducts.length})
      </h1>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => (
          <div
            key={product._id}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <Link
              href={`/products/${product._id}`}
              className="aspect-square bg-slate-100"
            >
              <img
                src={
                  product.images[0] ||
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop"
                }
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <Link
                href={`/products/${product._id}`}
                className="font-semibold text-slate-900 hover:text-emerald-600"
              >
                {product.name}
              </Link>
              <p className="mt-1 text-sm font-bold text-emerald-700">
                {formatCurrency(product.price)}
              </p>

              <div className="mt-auto flex items-center gap-2 pt-4">
                <Link
                  href={`/products/${product._id}`}
                  className="flex-1 rounded-lg bg-emerald-600 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  View Product
                </Link>
                <button
                  type="button"
                  onClick={() => removeFromWishlist(product._id)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
