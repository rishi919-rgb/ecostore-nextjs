import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review, type IReview } from "@/models/Review";
import { User } from "@/models/User";
import type { ReviewDTO } from "@/types";

export function serializeReview(doc: Partial<IReview> & { _id: unknown }): ReviewDTO {
  const rawUser = doc.user as unknown as {
    _id?: unknown;
    name?: string;
    image?: string;
  } | null;

  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: {
      _id: rawUser?._id ? String(rawUser._id) : String(doc.user),
      name: rawUser?.name || "Verified Buyer",
      image: rawUser?.image || "",
    },
    rating: Number(doc.rating ?? 0),
    comment: doc.comment ?? "",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export async function recalculateProductRating(productId: string) {
  await connectToDatabase();
  const objId = new mongoose.Types.ObjectId(productId);

  const stats = await Review.aggregate([
    { $match: { product: objId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  const avgRating =
    stats.length > 0 ? Number(Number(stats[0].avgRating).toFixed(1)) : 0;
  const numReviews = stats.length > 0 ? Number(stats[0].numReviews) : 0;

  await Product.findByIdAndUpdate(productId, {
    $set: { rating: avgRating, numReviews },
  });
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(productId)) return false;

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });

  return Boolean(deliveredOrder);
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  await connectToDatabase();
  void User.modelName;
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => serializeReview(d));
}

export async function addReview(params: {
  userId: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<
  | { ok: true; review: ReviewDTO }
  | { ok: false; status: 400 | 403 | 404 | 409; error: string }
> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(params.productId)) {
    return { ok: false, status: 404, error: "Product not found." };
  }

  const productExists = await Product.exists({ _id: params.productId });
  if (!productExists) {
    return { ok: false, status: 404, error: "Product not found." };
  }

  const isVerifiedBuyer = await canUserReviewProduct(
    params.userId,
    params.productId
  );
  if (!isVerifiedBuyer) {
    return {
      ok: false,
      status: 403,
      error: "Only customers who have received this product can write a review.",
    };
  }

  const existing = await Review.findOne({
    product: params.productId,
    user: params.userId,
  });
  if (existing) {
    return {
      ok: false,
      status: 409,
      error: "You have already reviewed this product. You can edit your review below.",
    };
  }

  const created = await Review.create({
    product: params.productId,
    user: params.userId,
    rating: params.rating,
    comment: params.comment,
  });

  await recalculateProductRating(params.productId);
  const populated = await Review.findById(created._id)
    .populate("user", "name image")
    .lean();

  return {
    ok: true,
    review: serializeReview(populated!),
  };
}

export async function updateReview(params: {
  reviewId: string;
  userId: string;
  rating: number;
  comment: string;
}): Promise<
  | { ok: true; productId: string; review: ReviewDTO }
  | { ok: false; status: 403 | 404; error: string }
> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(params.reviewId)) {
    return { ok: false, status: 404, error: "Review not found." };
  }

  const review = await Review.findById(params.reviewId);
  if (!review) {
    return { ok: false, status: 404, error: "Review not found." };
  }

  if (review.user.toString() !== params.userId) {
    return { ok: false, status: 403, error: "You can only edit your own review." };
  }

  review.rating = params.rating;
  review.comment = params.comment;
  await review.save();

  await recalculateProductRating(review.product.toString());
  const populated = await Review.findById(review._id)
    .populate("user", "name image")
    .lean();

  return {
    ok: true,
    productId: review.product.toString(),
    review: serializeReview(populated!),
  };
}

export async function deleteReview(params: {
  reviewId: string;
  actorId: string;
  isAdmin: boolean;
}): Promise<
  | { ok: true; productId: string }
  | { ok: false; status: 403 | 404; error: string }
> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(params.reviewId)) {
    return { ok: false, status: 404, error: "Review not found." };
  }

  const review = await Review.findById(params.reviewId);
  if (!review) {
    return { ok: false, status: 404, error: "Review not found." };
  }

  if (!params.isAdmin && review.user.toString() !== params.actorId) {
    return { ok: false, status: 403, error: "You can only delete your own review." };
  }

  const productId = review.product.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { ok: true, productId };
}
