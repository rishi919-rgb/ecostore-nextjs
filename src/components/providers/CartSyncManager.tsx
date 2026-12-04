"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const ownerUserId = useCartStore((s) => s.ownerUserId);
  const setItems = useCartStore((s) => s.setItems);
  const setOwnerUserId = useCartStore((s) => s.setOwnerUserId);
  const clearCart = useCartStore((s) => s.clearCart);
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "unauthenticated") {
      // If session expired or user signed out externally, clear cached user cart
      if (ownerUserId !== null) {
        clearCart();
        setOwnerUserId(null);
      }
      return;
    }

    if (status === "authenticated" && session?.user?.id) {
      const userId = session.user.id;
      if (syncingRef.current) return;

      const runSync = async () => {
        syncingRef.current = true;
        try {
          if (ownerUserId !== userId) {
            // Guest items (ownerUserId === null) or items from another account: merge into DB cart
            const res = await fetch("/api/cart", {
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
            if (res.ok) {
              const data = await res.json();
              if (Array.isArray(data.items)) {
                setItems(data.items);
              }
              setOwnerUserId(userId);
            }
          } else {
            // Already synced for this user: refresh authoritative DB state without re-merging
            const res = await fetch("/api/cart", { cache: "no-store" });
            if (res.ok) {
              const data = await res.json();
              if (Array.isArray(data.items)) {
                setItems(data.items);
              }
            }
          }
        } catch (err) {
          console.error("Cart sync error:", err);
        } finally {
          syncingRef.current = false;
        }
      };

      void runSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasHydrated, status, session?.user?.id]);

  return null;
}
