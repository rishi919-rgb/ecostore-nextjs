import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getApiUser } from "@/lib/auth-helpers";
import {
  getOrderById,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { updateOrderStatusSchema } from "@/lib/validations/order";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    const ownerId =
      typeof order.user === "string" ? order.user : order.user._id;
    if (user.role !== "ADMIN" && ownerId !== user.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: order }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const parsed = updateOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const { id } = await context.params;
    const result = await transitionOrderStatus({
      orderId: id,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.error },
        { status: result.status }
      );
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);

    return NextResponse.json(
      { success: true, data: result.order },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update order status" },
      { status: 500 }
    );
  }
}
