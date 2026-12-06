import Link from "next/link";
import { Star } from "lucide-react";
import type { ProductType } from "@/types/products";
import { formatCurrency } from "@/lib/pricing";
import WishlistButton from "./WishlistButton";
import QuickAddButton from "./QuickAddButton";

export default function ProductCard({ product }: { product: ProductType }) {
  const mainImage =
    product.images[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80";

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link
        href={`/products/${product._id}`}
        className="relative block aspect-square overflow-hidden bg-slate-100"
      >
        <img
          src={mainImage}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute right-2 top-2">
          <WishlistButton productId={product._id} />
        </div>
        {product.stock <= 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
        {product.isFeatured && product.stock > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate font-medium text-emerald-700">
            {product.category}
          </span>
          <span className="truncate">{product.brand}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-emerald-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium">{product.rating.toFixed(1)}</span>
          <span className="text-slate-400">({product.numReviews})</span>
        </div>

        <div className="mt-auto pt-3">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            <span className="text-xs text-slate-500">
              {product.stock > 0 ? `${product.stock} left` : "Unavailable"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <QuickAddButton
              productId={product._id}
              name={product.name}
              price={product.price}
              image={mainImage}
              variant={product.variants[0] || "Standard"}
              stock={product.stock}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
