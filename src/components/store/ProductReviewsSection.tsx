import { Star } from "lucide-react";
import { getProductReviews } from "@/lib/services/review.service";
import ReviewControls from "./ReviewControls";

export default async function ProductReviewsSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const reviews = await getProductReviews(productId);

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Verified buyer feedback for this item
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2">
          <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          <span className="text-lg font-bold text-slate-900">
            {rating.toFixed(1)}
          </span>
          <span className="text-sm text-slate-500">
            ({numReviews} {numReviews === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      <ReviewControls productId={productId} reviews={reviews} />
    </section>
  );
}
