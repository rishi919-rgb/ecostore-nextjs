"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";

export default function QuickAddButton({
  productId,
  name,
  price,
  image,
  variant,
  stock,
}: {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
}) {
  const { addItem } = useCartActions();
  const [added, setAdded] = useState(false);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (stock <= 0) return;

    await addItem({
      productId,
      name,
      price,
      image,
      variant: variant || "Standard",
      quantity: 1,
      stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      disabled={stock <= 0}
      onClick={handleAdd}
      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
        stock <= 0
          ? "cursor-not-allowed bg-slate-100 text-slate-400"
          : added
          ? "bg-emerald-700 text-white"
          : "bg-emerald-600 text-white hover:bg-emerald-700"
      }`}
    >
      {added ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Added
        </>
      ) : (
        <>
          <ShoppingBag className="h-3.5 w-3.5" />
          {stock <= 0 ? "Out of Stock" : "Add to Cart"}
        </>
      )}
    </button>
  );
}
