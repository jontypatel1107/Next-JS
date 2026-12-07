"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import { checkoutSchema, type CheckoutInput } from "@/backend/validations/checkout";
import { updateOrderStatusSchema } from "@/backend/validations/order";
import {
  placeOrderFromCart,
  transitionOrderStatus,
} from "@/backend/services/order.service";
import type { ActionResult, OrderStatus } from "@/types";

export async function placeOrderAction(
  input: CheckoutInput
): Promise<ActionResult<{ orderId: string }>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping address details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId: string | undefined;

  try {
    const result = await placeOrderFromCart(user.id, parsed.data);
    if (result.status !== 201 || !result.orderId) {
      return { success: false, message: result.message };
    }
    createdOrderId = result.orderId;
  } catch {
    return {
      success: false,
      message: "Unable to place order right now. Please try again.",
    };
  }

  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/products");
  redirect(`/orders/${createdOrderId}/success`);
}

export async function userOrderTransitionAction(
  orderId: string,
  nextStatus: OrderStatus,
  note: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in." };
  }

  const parsed = updateOrderStatusSchema.safeParse({
    orderId,
    nextStatus,
    note,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid order action.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      nextStatus: parsed.data.nextStatus,
      actorId: user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });

    if (result.status !== 200) {
      return { success: false, message: result.message };
    }

    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to update order status." };
  }
}

export async function adminOrderTransitionAction(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden: Admin access required." };
  }

  const parsed = updateOrderStatusSchema.safeParse({
    orderId,
    nextStatus,
    note,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      nextStatus: parsed.data.nextStatus,
      actorId: user.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });

    if (result.status !== 200) {
      return { success: false, message: result.message };
    }

    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath("/products");
    return { success: true, message: result.message };
  } catch {
    return { success: false, message: "Failed to update order status." };
  }
}
