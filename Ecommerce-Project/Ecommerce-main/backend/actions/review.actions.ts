"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import { reviewSchema } from "@/backend/validations/review";
import { createOrUpdateReview, deleteReview } from "@/backend/services/review.service";
import type { ActionResult } from "@/types";

export async function saveReviewAction(
  productId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in to submit a review." };
  }

  const raw = {
    rating: formData.get("rating"),
    comment: String(formData.get("comment") ?? ""),
  };

  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the review errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await createOrUpdateReview(user.id, productId, parsed.data);
    if (result.status !== 200) {
      return { success: false, message: result.message };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to save review. Please try again." };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in." };
  }

  try {
    const result = await deleteReview(reviewId, user.id, user.role === "ADMIN");
    if (result.status !== 200) {
      return { success: false, message: result.message };
    }

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to delete review." };
  }
}
