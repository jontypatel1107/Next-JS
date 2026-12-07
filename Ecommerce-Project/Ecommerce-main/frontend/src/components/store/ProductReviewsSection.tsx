import { Star, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import {
  getReviewsByProduct,
  hasUserPurchasedProduct,
} from "@/backend/services/review.service";
import ReviewForm from "./ReviewForm";

export default async function ProductReviewsSection({
  productId,
  rating,
  numReviews,
}: {
  productId: string;
  rating: number;
  numReviews: number;
}) {
  const [reviews, user] = await Promise.all([
    getReviewsByProduct(productId),
    getCurrentUser(),
  ]);

  const canReview = user ? await hasUserPurchasedProduct(user.id, productId) : false;
  const existingReview = user
    ? reviews.find((r) => r.user._id === user.id) ?? null
    : null;

  return (
    <section className="mt-14 border-t border-[var(--border)] pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Customer Reviews</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-[var(--muted)]">
            <Star size={16} className="fill-[#D4944E] text-[#D4944E]" />
            <span className="font-semibold text-[var(--foreground)]">
              {rating.toFixed(1)} out of 5
            </span>
            <span>({numReviews} {numReviews === 1 ? "review" : "reviews"})</span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div>
          {canReview ? (
            <ReviewForm productId={productId} existingReview={existingReview} />
          ) : (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--secondary)] p-5 text-sm text-[var(--muted)]">
              <p className="font-medium text-[var(--foreground)]">
                Verified Buyers Only
              </p>
              <p className="mt-1">
                {user
                  ? "You can write a review once an order containing this product is delivered."
                  : "Sign in and purchase this product to leave a verified review."}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-2">
          {reviews.length === 0 ? (
            <p className="rounded-xl border border-[var(--border)] bg-white p-6 text-sm text-[var(--muted)]">
              No reviews yet. Be the first verified buyer to review this product!
            </p>
          ) : (
            reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-xl border border-[var(--border)] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{review.user.name}</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
                        <ShieldCheck size={12} /> Verified Buyer
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={14}
                          className={
                            s <= review.rating
                              ? "fill-[#D4944E] text-[#D4944E]"
                              : "text-gray-200"
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <time className="text-xs text-[var(--muted)]">
                    {new Date(review.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </time>
                </div>
                <p className="mt-3 text-sm leading-6 text-[var(--foreground)]">
                  {review.comment}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
