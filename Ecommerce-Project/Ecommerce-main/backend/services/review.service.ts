import mongoose from "mongoose";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { Review } from "@/backend/models/Review";
import { Order } from "@/backend/models/Order";
import { Product } from "@/backend/models/Product";
import type { IReviewDTO } from "@/types";
import type { ReviewInput } from "@/backend/validations/review";

export async function getReviewsByProduct(productId: string): Promise<IReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();

  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const userObj = doc.user as unknown as {
      _id?: unknown;
      name?: string;
      image?: string;
    };
    return {
      _id: String(doc._id),
      product: String(doc.product),
      user: {
        _id: String(userObj?._id ?? ""),
        name: userObj?.name ?? "Verified Customer",
        image: userObj?.image ?? "",
      },
      rating: Number(doc.rating),
      comment: String(doc.comment),
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  });
}

export async function hasUserPurchasedProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }
  await connectToDatabase();
  const order = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(order);
}

export async function recalculateProductRating(productId: string): Promise<void> {
  await connectToDatabase();
  const objectId = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate([
    { $match: { product: objectId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length === 0) {
    await Product.findByIdAndUpdate(productId, {
      $set: { rating: 0, numReviews: 0 },
    });
  } else {
    const avg = Math.round(stats[0].avgRating * 10) / 10;
    await Product.findByIdAndUpdate(productId, {
      $set: { rating: avg, numReviews: stats[0].count },
    });
  }
}

export async function createOrUpdateReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<{ status: number; message: string }> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { status: 400, message: "Invalid product ID." };
  }

  await connectToDatabase();
  const productExists = await Product.exists({ _id: productId, isActive: true });
  if (!productExists) {
    return { status: 404, message: "Product not found." };
  }

  const verified = await hasUserPurchasedProduct(userId, productId);
  if (!verified) {
    return {
      status: 403,
      message: "Only customers who received this product can write a review.",
    };
  }

  await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating: input.rating, comment: input.comment } },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(productId);
  return { status: 200, message: "Review saved successfully." };
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  isAdmin: boolean
): Promise<{ status: number; message: string; productId?: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { status: 400, message: "Invalid review ID." };
  }

  await connectToDatabase();
  const review = await Review.findById(reviewId);
  if (!review) {
    return { status: 404, message: "Review not found." };
  }

  if (!isAdmin && review.user.toString() !== actorId) {
    return { status: 403, message: "You can only delete your own review." };
  }

  const productId = review.product.toString();
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);

  return { status: 200, message: "Review deleted.", productId };
}
