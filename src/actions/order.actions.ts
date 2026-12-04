"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  createOrderFromDbCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  shippingAddressSchema,
  updateOrderStatusSchema,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import type { ActionResult, OrderStatus } from "@/types";

export async function placeOrderAction(
  input: ShippingAddressInput
): Promise<ActionResult<{ orderId: string }>> {
  let createdOrderId = "";

  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Please sign in to place an order." };
    }

    const parsed = shippingAddressSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please check your shipping details.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const result = await createOrderFromDbCart(user.id, parsed.data);
    if (!result.ok) {
      return {
        success: false,
        message: result.error,
      };
    }

    createdOrderId = result.order._id;

    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/products");
  } catch (error) {
    console.error("placeOrderAction error:", error);
    return {
      success: false,
      message: "Could not place order. Please try again.",
    };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

export async function updateUserOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note: string
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = updateOrderStatusSchema.safeParse({
      status: nextStatus,
      note,
    });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid status update request.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    // Users may only execute USER-role transitions (CANCELLED or RETURN_REQUESTED)
    const result = await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });

    if (!result.ok) {
      return {
        success: false,
        message: result.error,
      };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order updated to ${result.order.status}.`,
    };
  } catch (error) {
    console.error("updateUserOrderStatusAction error:", error);
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note = ""
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }
    if (user.role !== "ADMIN") {
      return { success: false, message: "Admin access required." };
    }

    const parsed = updateOrderStatusSchema.safeParse({
      status: nextStatus,
      note,
    });
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid status update request.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const result = await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });

    if (!result.ok) {
      return {
        success: false,
        message: result.error,
      };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order status changed to ${result.order.status}.`,
    };
  } catch (error) {
    console.error("adminUpdateOrderStatusAction error:", error);
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}
