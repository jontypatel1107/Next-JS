import { z } from "zod";

export const orderStatusValues = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const updateOrderStatusSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  nextStatus: z.enum(orderStatusValues),
  note: z.string().trim().max(300).optional(),
});

export const orderActionReasonSchema = z.object({
  note: z.string().trim().min(3, "Please provide a reason (at least 3 characters).").max(300),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
