import { NextRequest, NextResponse } from "next/server";
import { getApiUser } from "@/lib/auth-helpers";
import { canUserReviewProduct } from "@/lib/services/review.service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const user = await getApiUser();
    if (!user) {
      return NextResponse.json({ canReview: false, loggedIn: false });
    }
    const { id } = await context.params;
    const canReview = await canUserReviewProduct(user.id, id);
    return NextResponse.json({ canReview, loggedIn: true });
  } catch (error) {
    console.error("GET /api/products/[id]/eligibility error:", error);
    return NextResponse.json({ canReview: false, loggedIn: false });
  }
}
