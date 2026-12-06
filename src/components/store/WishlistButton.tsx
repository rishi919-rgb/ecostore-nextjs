"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useHasHydrated } from "@/hooks/useHasHydrated";

export default function WishlistButton({
  productId,
  className = "",
  showLabel = false,
}: {
  productId: string;
  className?: string;
  showLabel?: boolean;
}) {
  const hydrated = useHasHydrated();
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const active = hydrated && productIds.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-sm font-medium transition ${
        active
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-rose-600"
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${active ? "fill-rose-500 text-rose-500" : ""}`} />
      {showLabel && (
        <span>{active ? "Wishlisted" : "Add to Wishlist"}</span>
      )}
    </button>
  );
}
