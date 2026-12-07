"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import { productSchema, type ProductInput } from "@/backend/validations/product";
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/backend/services/product.service";
import type { ActionResult } from "@/types";

function revalidateProductPaths(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

export async function createProductAction(
  input: ProductInput
): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const created = await createProduct(parsed.data);
    revalidateProductPaths(created._id);
    return {
      success: true,
      message: "Product created successfully.",
      data: { id: created._id },
    };
  } catch {
    return { success: false, message: "Failed to create product." };
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductInput
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateProduct(productId, parsed.data);
    if (!updated) {
      return { success: false, message: "Product not found." };
    }
    revalidateProductPaths(productId);
    return { success: true, message: "Product updated successfully." };
  } catch {
    return { success: false, message: "Failed to update product." };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  try {
    const result = await deleteProduct(productId);
    if (!result) {
      return { success: false, message: "Product not found." };
    }
    revalidateProductPaths(productId);
    return {
      success: true,
      message: result.softDeleted
        ? "Product has existing orders and was archived (marked inactive)."
        : "Product deleted permanently.",
    };
  } catch {
    return { success: false, message: "Failed to delete product." };
  }
}
