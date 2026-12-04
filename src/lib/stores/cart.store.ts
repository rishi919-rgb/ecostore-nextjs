"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

type CartState = {
  items: CartItemDTO[];
  ownerUserId: string | null;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setOwnerUserId: (userId: string | null) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: CartItemDTO) => CartItemDTO[];
  removeItem: (productId: string, variant: string) => CartItemDTO[];
  increaseQuantity: (productId: string, variant: string) => CartItemDTO[];
  decreaseQuantity: (productId: string, variant: string) => CartItemDTO[];
  clearCart: () => CartItemDTO[];
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      ownerUserId: null,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setOwnerUserId: (userId) => set({ ownerUserId: userId }),
      setItems: (items) => set({ items }),

      addItem: (incoming) => {
        if (incoming.stock <= 0) return get().items;
        const current = get().items;
        const variant = incoming.variant || "Standard";
        const idx = current.findIndex(
          (i) => i.productId === incoming.productId && i.variant === variant
        );

        let next: CartItemDTO[];
        if (idx >= 0) {
          next = current.map((item, i) => {
            if (i !== idx) return item;
            const maxStock = Math.max(1, incoming.stock || item.stock);
            const updatedQty = Math.min(
              item.quantity + Math.max(1, incoming.quantity),
              maxStock
            );
            return { ...item, stock: maxStock, quantity: updatedQty };
          });
        } else {
          const qty = Math.min(
            Math.max(1, incoming.quantity),
            Math.max(1, incoming.stock)
          );
          next = [...current, { ...incoming, variant, quantity: qty }];
        }

        set({ items: next });
        return next;
      },

      removeItem: (productId, variant) => {
        const next = get().items.filter(
          (i) => !(i.productId === productId && i.variant === variant)
        );
        set({ items: next });
        return next;
      },

      increaseQuantity: (productId, variant) => {
        const next = get().items.map((item) => {
          if (item.productId !== productId || item.variant !== variant) {
            return item;
          }
          const maxStock = Math.max(1, item.stock);
          return {
            ...item,
            quantity: Math.min(item.quantity + 1, maxStock),
          };
        });
        set({ items: next });
        return next;
      },

      decreaseQuantity: (productId, variant) => {
        const next = get().items.map((item) => {
          if (item.productId !== productId || item.variant !== variant) {
            return item;
          }
          return {
            ...item,
            quantity: Math.max(1, item.quantity - 1),
          };
        });
        set({ items: next });
        return next;
      },

      clearCart: () => {
        set({ items: [] });
        return [];
      },
    }),
    {
      name: "eco-cart-storage",
      partialize: (state) => ({
        items: state.items,
        ownerUserId: state.ownerUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
