"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  addReview,
  deleteReview,
  updateReview,
} from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review";
import type { ActionResult } from "@/types";

export async function addReviewAction(
  productId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Please sign in to write a review." };
    }

    const parsed = reviewSchema.safeParse({
      rating: formData.get("rating"),
      comment: String(formData.get("comment") ?? ""),
    });

    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the review errors.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const result = await addReview({
      userId: user.id,
      productId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return { success: false, message: result.error };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: "Thank you! Your review has been posted.",
    };
  } catch (error) {
    console.error("addReviewAction error:", error);
    return {
      success: false,
      message: "Could not submit review.",
    };
  }
}

export async function updateReviewAction(
  reviewId: string,
  productId: string,
  rating: number,
  comment: string
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      return {
        success: false,
        message: "Please provide a valid rating and comment.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

    const result = await updateReview({
      reviewId,
      userId: user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });

    if (!result.ok) {
      return { success: false, message: result.error };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: "Your review has been updated.",
    };
  } catch (error) {
    console.error("updateReviewAction error:", error);
    return {
      success: false,
      message: "Could not update review.",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId: string
): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Authentication required." };
    }

    const result = await deleteReview({
      reviewId,
      actorId: user.id,
      isAdmin: user.role === "ADMIN",
    });

    if (!result.ok) {
      return { success: false, message: result.error };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Review deleted.",
    };
  } catch (error) {
    console.error("deleteReviewAction error:", error);
    return {
      success: false,
      message: "Could not delete review.",
    };
  }
}
