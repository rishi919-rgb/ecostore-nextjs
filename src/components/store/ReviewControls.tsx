"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle2, Edit3, Star, Trash2 } from "lucide-react";
import {
  addReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/review.actions";
import type { ActionResult, ReviewDTO } from "@/types";

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-slate-300"
          }`}
        />
      ))}
    </div>
  );
}

export default function ReviewControls({
  productId,
  reviews,
}: {
  productId: string;
  reviews: ReviewDTO[];
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [canReview, setCanReview] = useState(false);
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [isPending, startTransition] = useTransition();

  const boundAddAction = addReviewAction.bind(null, productId);
  const [formState, formAction, isAddPending] = useActionState<
    ActionResult | null,
    FormData
  >(boundAddAction, null);

  const currentUserId = session?.user?.id;
  const userExistingReview = currentUserId
    ? reviews.find((r) => r.user._id === currentUserId)
    : undefined;

  useEffect(() => {
    if (status !== "authenticated" || !currentUserId) {
      return;
    }

    let cancelled = false;
    fetch(`/api/products/${productId}/eligibility`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setCanReview(Boolean(data?.canReview));
        }
      })
      .catch(() => {
        if (!cancelled) setCanReview(false);
      })
      .finally(() => {
        if (!cancelled) setCheckingEligibility(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, currentUserId, productId]);

  const effectiveCanReview = status === "authenticated" && canReview;

  useEffect(() => {
    if (formState?.success) {
      router.refresh();
    }
  }, [formState?.success, router]);

  const startEdit = (review: ReviewDTO) => {
    setEditingId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setActionError("");
    setActionMessage("");
  };

  const handleSaveEdit = (reviewId: string) => {
    setActionError("");
    setActionMessage("");
    startTransition(async () => {
      const res = await updateReviewAction(
        reviewId,
        productId,
        editRating,
        editComment
      );
      if (!res.success) {
        setActionError(res.message);
        return;
      }
      setEditingId(null);
      setActionMessage(res.message);
      router.refresh();
    });
  };

  const handleDelete = (reviewId: string) => {
    if (!window.confirm("Delete your review?")) return;
    setActionError("");
    setActionMessage("");
    startTransition(async () => {
      const res = await deleteReviewAction(reviewId, productId);
      if (!res.success) {
        setActionError(res.message);
        return;
      }
      setActionMessage(res.message);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Add Review Form */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">
          Write a Customer Review
        </h3>

        {status !== "authenticated" ? (
          <p className="mt-2 text-sm text-slate-600">
            Please{" "}
            <Link
              href={`/login?callbackUrl=/products/${productId}`}
              className="font-semibold text-emerald-600 hover:underline"
            >
              sign in
            </Link>{" "}
            to review products you have purchased and received.
          </p>
        ) : checkingEligibility ? (
          <p className="mt-2 text-sm text-slate-500">
            Checking purchase eligibility...
          </p>
        ) : userExistingReview ? (
          <p className="mt-2 text-sm text-slate-600">
            You have already reviewed this product. You can edit or delete your
            review below.
          </p>
        ) : !effectiveCanReview ? (
          <p className="mt-2 text-sm text-slate-600">
            Only verified buyers with a{" "}
            <span className="font-medium text-slate-800">Delivered</span> order
            containing this product can post a review.
          </p>
        ) : (
          <form action={formAction} className="mt-4 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified Purchase Eligible
            </div>

            <div>
              <label
                htmlFor="review-rating"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Rating
              </label>
              <select
                id="review-rating"
                name="rating"
                defaultValue="5"
                aria-describedby="review-rating-error"
                className="w-full max-w-xs rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Very Good</option>
                <option value="3">3 - Good</option>
                <option value="2">2 - Fair</option>
                <option value="1">1 - Poor</option>
              </select>
              {formState?.fieldErrors?.rating && (
                <p
                  id="review-rating-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {formState.fieldErrors.rating[0]}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Your Review
              </label>
              <textarea
                id="review-comment"
                name="comment"
                rows={3}
                required
                placeholder="Share your experience with this product..."
                aria-describedby="review-comment-error"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              {formState?.fieldErrors?.comment && (
                <p
                  id="review-comment-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {formState.fieldErrors.comment[0]}
                </p>
              )}
            </div>

            {formState?.message && (
              <p
                role="alert"
                className={`text-sm font-medium ${
                  formState.success ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {formState.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isAddPending}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isAddPending ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}
      </div>

      {actionMessage && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800"
        >
          {actionMessage}
        </div>
      )}
      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800"
        >
          {actionError}
        </div>
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No reviews yet. Be the first verified customer to review this product!
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isOwner = currentUserId === review.user._id;
            const isEditing = editingId === review._id;

            return (
              <div
                key={review._id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {review.user.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified Purchase
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {!isEditing && <StarDisplay rating={review.rating} />}
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-3">
                    <div>
                      <label
                        htmlFor={`edit-rating-${review._id}`}
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        Rating
                      </label>
                      <select
                        id={`edit-rating-${review._id}`}
                        value={editRating}
                        onChange={(e) => setEditRating(Number(e.target.value))}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} Stars
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`edit-comment-${review._id}`}
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        Comment
                      </label>
                      <textarea
                        id={`edit-comment-${review._id}`}
                        rows={3}
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSaveEdit(review._id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {isPending ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-slate-700">
                      {review.comment}
                    </p>
                    {isOwner && (
                      <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => startEdit(review)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-emerald-600"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(review._id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
