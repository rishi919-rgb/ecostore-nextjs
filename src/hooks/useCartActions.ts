"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { CartItemDTO } from "@/types";

async function pushCartToServer(items: CartItemDTO[]) {
  try {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        items: items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items)) {
        useCartStore.getState().setItems(data.items);
      }
    }
  } catch (err) {
    console.error("Failed to sync cart:", err);
  }
}

export function useCartActions() {
  const { status } = useSession();
  const store = useCartStore();

  const addItem = useCallback(
    async (item: CartItemDTO) => {
      const next = store.addItem(item);
      if (status === "authenticated") {
        await pushCartToServer(next);
      }
    },
    [status, store]
  );

  const removeItem = useCallback(
    async (productId: string, variant: string) => {
      const next = store.removeItem(productId, variant);
      if (status === "authenticated") {
        await pushCartToServer(next);
      }
    },
    [status, store]
  );

  const increaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      const next = store.increaseQuantity(productId, variant);
      if (status === "authenticated") {
        await pushCartToServer(next);
      }
    },
    [status, store]
  );

  const decreaseQuantity = useCallback(
    async (productId: string, variant: string) => {
      const next = store.decreaseQuantity(productId, variant);
      if (status === "authenticated") {
        await pushCartToServer(next);
      }
    },
    [status, store]
  );

  const clearCart = useCallback(async () => {
    const next = store.clearCart();
    if (status === "authenticated") {
      await pushCartToServer(next);
    }
  }, [status, store]);

  return {
    items: store.items,
    hasHydrated: store.hasHydrated,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
