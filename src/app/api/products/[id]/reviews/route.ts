import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id, false);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const reviews = await getProductReviews(product._id);
    return NextResponse.json(
      {
        success: true,
        rating: product.rating,
        numReviews: product.numReviews,
        reviews,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products/[id]/reviews error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load reviews" },
      { status: 500 }
    );
  }
}
