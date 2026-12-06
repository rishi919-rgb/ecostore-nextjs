"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import WishlistButton from "./WishlistButton";

export default function ProductPurchaseControls({
  productId,
  name,
  price,
  image,
  variants,
  stock,
}: {
  productId: string;
  name: string;
  price: number;
  image: string;
  variants: string[];
  stock: number;
}) {
  const router = useRouter();
  const { addItem } = useCartActions();

  const availableVariants = variants.length > 0 ? variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(availableVariants[0]);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");

  const outOfStock = stock <= 0;

  const handleAddToCart = async () => {
    if (outOfStock) return;
    await addItem({
      productId,
      name,
      price,
      image,
      variant: selectedVariant,
      quantity,
      stock,
    });
    setFeedback(`Added ${quantity} x ${selectedVariant} to your cart.`);
    setTimeout(() => setFeedback(""), 2500);
  };

  return (
    <div className="space-y-5">
      {/* Variant Selector */}
      <div>
        <span className="mb-2 block text-sm font-medium text-slate-700">
          Select Variant
        </span>
        <div className="flex flex-wrap gap-2">
          {availableVariants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition ${
                selectedVariant === variant
                  ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity Selector */}
      <div>
        <span className="mb-2 block text-sm font-medium text-slate-700">
          Quantity
        </span>
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
          <button
            type="button"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            disabled={outOfStock || quantity >= stock}
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            aria-label="Increase quantity"
            className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition ${
            outOfStock
              ? "cursor-not-allowed bg-slate-300 text-slate-600"
              : "bg-emerald-600 hover:bg-emerald-700"
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          {outOfStock ? "Out of Stock" : "Add to Cart"}
        </button>

        <WishlistButton
          productId={productId}
          showLabel
          className="px-4 py-3 rounded-xl"
        />
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to previous page
      </button>
    </div>
  );
}
