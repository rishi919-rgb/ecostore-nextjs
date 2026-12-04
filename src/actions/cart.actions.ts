"use server";

import { getCurrentUser } from "@/lib/auth-helpers";
import { syncUserCart } from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartAction(
  mode: "merge" | "replace",
  items: { productId: string; variant: string; quantity: number }[]
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = cartSyncSchema.safeParse({ mode, items });
    if (!parsed.success) {
      return { success: false, message: "Invalid cart data." };
    }

    const synced = await syncUserCart(
      user.id,
      parsed.data.mode,
      parsed.data.items
    );

    return {
      success: true,
      message: "Cart synced.",
      data: synced,
    };
  } catch (error) {
    console.error("syncCartAction error:", error);
    return {
      success: false,
      message: "Failed to sync cart.",
    };
  }
}
