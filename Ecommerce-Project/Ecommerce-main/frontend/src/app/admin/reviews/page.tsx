import Link from "next/link";
import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getAllReviewsAdmin } from "@/backend/services/stats.service";
import DeleteReviewButton from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Reviews",
};

export default async function AdminReviewsPage() {
  const reviews = await getAllReviewsAdmin();

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-600">
          Moderation
        </p>
        <h1 className="mt-1 font-sans text-3xl font-bold tracking-tight text-slate-900">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Customer reviews across all products.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Comment</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[var(--muted)]">
                  No reviews submitted yet.
                </td>
              </tr>
            ) : (
              reviews.map((r) => (
                <tr key={r._id} className="hover:bg-[var(--background)]">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      href={`/products/${r.productId}`}
                      className="hover:text-[var(--primary)] hover:underline"
                    >
                      {r.productName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    <p className="font-medium text-[var(--foreground)]">{r.userName}</p>
                    <p className="text-xs">{r.userEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 tabular-nums font-medium">
                      <Star size={13} className="fill-amber-400 text-amber-400" />
                      {r.rating}/5
                    </span>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-[var(--muted)]">{r.comment}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {new Date(r.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DeleteReviewButton reviewId={r._id} productId={r.productId} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
