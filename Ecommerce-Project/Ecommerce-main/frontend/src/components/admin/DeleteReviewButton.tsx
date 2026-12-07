"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/backend/actions/review.actions";

export default function DeleteReviewButton({
  reviewId,
  productId,
}: {
  reviewId: string;
  productId: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm("Delete this review and recalculate the product rating?")) {
      return;
    }
    setDeleting(true);
    await deleteReviewAction(reviewId, productId);
    setDeleting(false);
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={deleting}
      onClick={handleDelete}
      className="inline-flex items-center gap-1 text-xs font-medium text-[#9e1c24] hover:underline disabled:opacity-50"
    >
      <Trash2 size={14} strokeWidth={1.5} />
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}
