import mongoose from "mongoose";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { Cart } from "@/backend/models/Cart";
import { Product } from "@/backend/models/Product";
import { User } from "@/backend/models/User";
import { Order, type IOrder } from "@/backend/models/Order";
import { RevenueEntry } from "@/backend/models/RevenueEntry";
import { calculateOrderTotals } from "@/backend/lib/pricing";
import {
  canTransitionOrderStatus,
  shouldRestoreStockOnTransition,
} from "@/backend/lib/order-status";
import type {
  IOrderDTO,
  IShippingAddress,
  OrderStatus,
  UserRole,
} from "@/types";

function serializeOrder(doc: IOrder | (Record<string, unknown> & { _id: unknown })): IOrderDTO {
  const raw = doc as unknown as Record<string, unknown>;
  const userField = raw.user;
  let serializedUser: IOrderDTO["user"] = String(userField ?? "");
  if (userField && typeof userField === "object" && "_id" in userField) {
    const u = userField as { _id: unknown; name?: string; email?: string };
    serializedUser = {
      _id: String(u._id),
      name: String(u.name ?? "Customer"),
      email: String(u.email ?? ""),
    };
  }

  const items = Array.isArray(raw.items) ? raw.items : [];
  const history = Array.isArray(raw.statusHistory) ? raw.statusHistory : [];

  return {
    _id: String(raw._id),
    orderNumber: String(raw.orderNumber ?? ""),
    user: serializedUser,
    items: items.map((i: Record<string, unknown>) => ({
      product: String(i.product ?? ""),
      name: String(i.name ?? ""),
      image: String(i.image ?? "/images/logo.svg"),
      price: Number(i.price ?? 0),
      variant: String(i.variant ?? "Standard"),
      quantity: Number(i.quantity ?? 1),
    })),
    shippingAddress: raw.shippingAddress as IShippingAddress,
    subtotal: Number(raw.subtotal ?? 0),
    shippingFee: Number(raw.shippingFee ?? 0),
    total: Number(raw.total ?? 0),
    paymentMethod: "COD",
    status: raw.status as OrderStatus,
    statusHistory: history.map((h: Record<string, unknown>) => ({
      status: h.status as OrderStatus,
      changedBy: String(h.changedBy ?? ""),
      role: (h.role as UserRole) ?? "USER",
      note: h.note ? String(h.note) : "",
      changedAt: h.changedAt
        ? new Date(String(h.changedAt)).toISOString()
        : new Date().toISOString(),
    })),
    deliveredAt: raw.deliveredAt
      ? new Date(String(raw.deliveredAt)).toISOString()
      : null,
    createdAt: raw.createdAt
      ? new Date(String(raw.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: raw.updatedAt
      ? new Date(String(raw.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: IShippingAddress
): Promise<{ status: number; message: string; orderId?: string }> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return { status: 400, message: "Your cart is empty." };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Validate availability before decrementing
  for (const item of cart.items) {
    const product = productMap.get(String(item.product));
    if (!product || !product.isActive) {
      return {
        status: 409,
        message: "One or more items in your cart are no longer available.",
      };
    }
    if (product.stock < item.quantity) {
      return {
        status: 409,
        message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
      };
    }
  }

  // Atomically decrement stock with rollback on failure
  const decremented: Array<{ productId: mongoose.Types.ObjectId; quantity: number }> = [];
  const orderItems: Array<{
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }> = [];

  for (const item of cart.items) {
    const product = productMap.get(String(item.product))!;
    const updated = await Product.findOneAndUpdate(
      {
        _id: item.product,
        isActive: true,
        stock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      // Roll back previously decremented items
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, {
          $inc: { stock: prev.quantity },
        });
      }
      return {
        status: 409,
        message: `"${product.name}" just went out of stock. Please update your cart.`,
      };
    }

    decremented.push({ productId: item.product, quantity: item.quantity });
    orderItems.push({
      product: item.product,
      name: product.name,
      image: product.images?.[0] || "/images/logo.svg",
      price: product.price,
      variant: item.variant || "Standard",
      quantity: item.quantity,
    });
  }

  const { subtotal, shippingFee, total } = calculateOrderTotals(orderItems);
  const orderNumber = `KLM-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const created = await Order.create({
    orderNumber,
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

  return {
    status: 201,
    message: "Order placed successfully!",
    orderId: created._id.toString(),
  };
}

export async function getUserOrders(
  userId: string,
  statusGroup?: string
): Promise<IOrderDTO[]> {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  if (statusGroup === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (statusGroup === "delivered") {
    filter.status = "DELIVERED";
  } else if (statusGroup === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (statusGroup === "returns") {
    filter.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map(serializeOrder);
}

export async function getAllOrdersAdmin(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const { status = "PENDING", search, page = 1, limit = 15 } = options;

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search && search.trim()) {
    const q = search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({ email: regex }).select("_id").lean();
    const matchingUserIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { orderNumber: regex },
      { "shippingAddress.fullName": regex },
      ...(matchingUserIds.length > 0 ? [{ user: { $in: matchingUserIds } }] : []),
    ];
  }

  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, Math.min(50, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map(serializeOrder),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getOrderById(
  orderId: string,
  actorId: string,
  isAdmin: boolean
): Promise<IOrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const doc = await Order.findById(orderId).populate("user", "name email").lean();
  if (!doc) return null;

  const ownerId =
    doc.user && typeof doc.user === "object" && "_id" in doc.user
      ? String((doc.user as { _id: unknown })._id)
      : String(doc.user);

  if (!isAdmin && ownerId !== actorId) {
    return null;
  }

  return serializeOrder(doc);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<{ status: number; message: string; order?: IOrderDTO }> {
  const { orderId, nextStatus, actorId, actorRole, note } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { status: 400, message: "Invalid order ID." };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId);
  if (!order) {
    return { status: 404, message: "Order not found." };
  }

  if (actorRole === "USER" && order.user.toString() !== actorId) {
    return { status: 404, message: "Order not found." };
  }

  const check = canTransitionOrderStatus(
    order.status,
    nextStatus,
    actorRole,
    order.deliveredAt
  );

  if (!check.allowed) {
    return {
      status: 409,
      message: check.reason || "Order status transition is not allowed.",
    };
  }

  const trimmedNote = (note ?? "").trim();
  if (check.requiresReason && trimmedNote.length < 3) {
    return {
      status: 400,
      message: "Please provide a reason (at least 3 characters).",
    };
  }

  const now = new Date();
  const updateFields: Record<string, unknown> = {
    status: nextStatus,
  };
  if (nextStatus === "DELIVERED") {
    updateFields.deliveredAt = now;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedNote,
          changedAt: now,
        },
      },
    },
    { new: true }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    return {
      status: 409,
      message: "Order status was modified concurrently. Please refresh and try again.",
    };
  }

  // Restore stock if cancelled, rejected, or returned
  if (shouldRestoreStockOnTransition(nextStatus)) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  // Record revenue ledger entries
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: order._id,
      type: "SALE",
      amount: order.total,
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: order._id,
      type: "REFUND",
      amount: -order.total,
    });
  }

  return {
    status: 200,
    message: `Order status updated to ${nextStatus}.`,
    order: serializeOrder(updated),
  };
}
