import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(req: NextRequest) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    const sp = req.nextUrl.searchParams;

    if (user.role === "ADMIN") {
      const result = await getAdminOrders({
        status: sp.get("status") || "ALL",
        search: sp.get("search") || undefined,
        page: Number(sp.get("page")) || 1,
        limit: Number(sp.get("limit")) || 20,
      });
      return NextResponse.json({ success: true, ...result }, { status: 200 });
    }

    const orders = await getUserOrders(user.id, sp.get("filter") || undefined);
    return NextResponse.json({ success: true, orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
