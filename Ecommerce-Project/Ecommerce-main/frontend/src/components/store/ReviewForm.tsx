"use client";

import { useActionState, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { saveReviewAction, deleteReviewAction } from "@/backend/actions/review.actions";
import type { IReviewDTO } from "@/types";

export default function ReviewForm({
  productId,
  existingReview,
}: {
  productId: string;
  existingReview?: IReviewDTO | null;
}) {
  const boundSave = saveReviewAction.bind(null, productId);
  const [state, formAction, pending] = useActionState(boundSave, null);
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");

  async function handleDelete() {
    if (!existingReview) return;
    setDeleting(true);
    const res = await deleteReviewAction(existingReview._id, productId);
    setDeleteMessage(res.message);
    if (res.success) {
      setComment("");
      setRating(5);
    }
    setDeleting(false);
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">
          {existingReview ? "Edit Your Review" : "Write a Review"}
        </h3>
        <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
          Verified Purchase
        </span>
      </div>

      {(state?.message || deleteMessage) && (
        <div
          role="alert"
          className={`mt-3 rounded-lg border px-3.5 py-2.5 text-sm ${
            state?.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {deleteMessage || state?.message}
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        <div>
          <span className="block text-sm font-medium">Rating</span>
          <input type="hidden" name="rating" value={rating} />
          <div className="mt-1.5 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`Rate ${value} out of 5`}
                className="p-0.5"
              >
                <Star
                  size={22}
                  className={
                    value <= rating
                      ? "fill-[#D4944E] text-[#D4944E]"
                      : "text-gray-300"
                  }
                />
              </button>
            ))}
          </div>
          {state?.fieldErrors?.rating && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.rating[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="review-comment" className="block text-sm font-medium">
            Your Review
          </label>
          <textarea
            id="review-comment"
            name="comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            aria-describedby={state?.fieldErrors?.comment ? "review-comment-error" : undefined}
            placeholder="Share what you liked or disliked about this product..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
          {state?.fieldErrors?.comment && (
            <p id="review-comment-error" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.comment[0]}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending} size="md">
            {pending
              ? "Saving..."
              : existingReview
              ? "Update Review"
              : "Submit Review"}
          </Button>

          {existingReview && (
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={deleting}
              onClick={handleDelete}
              className="gap-1.5 text-red-600 hover:bg-red-50"
            >
              <Trash2 size={15} />
              {deleting ? "Deleting..." : "Delete Review"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
