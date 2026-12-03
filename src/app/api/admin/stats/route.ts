import { NextResponse } from "next/server";
import { getApiAdmin } from "@/lib/auth-helpers";
import {
  getAdminOrderAndCatalogStats,
  getAdminRevenueStats,
} from "@/lib/services/stats.service";

export async function GET() {
  try {
    const adminCheck = await getApiAdmin();
    if (adminCheck.status === 401) {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }
    if (adminCheck.status === 403) {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 }
      );
    }

    const [catalogAndOrders, revenue] = await Promise.all([
      getAdminOrderAndCatalogStats(),
      getAdminRevenueStats(),
    ]);

    return NextResponse.json(
      {
        success: true,
        ...catalogAndOrders,
        revenue,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load admin statistics" },
      { status: 500 }
    );
  }
}
