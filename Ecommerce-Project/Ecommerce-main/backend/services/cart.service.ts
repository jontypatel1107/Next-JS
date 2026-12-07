import mongoose from "mongoose";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { Cart } from "@/backend/models/Cart";
import { Product } from "@/backend/models/Product";
import type { ICartItemDTO } from "@/types";

export interface CartItemInput {
  productId: string;
  variant: string;
  quantity: number;
}

async function normalizeCartItems(
  rawItems: CartItemInput[]
): Promise<{
  dbItems: Array<{ product: mongoose.Types.ObjectId; variant: string; quantity: number }>;
  dtoItems: ICartItemDTO[];
}> {
  const validIds = rawItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) {
    return { dbItems: [], dtoItems: [] };
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const mergedMap = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product) continue;

    const variant = (item.variant || product.variants?.[0] || "Standard").trim();
    const key = `${item.productId}::${variant}`;
    const existing = mergedMap.get(key);
    const desiredQty = (existing?.quantity ?? 0) + Math.max(1, Math.floor(item.quantity));
    const cappedQty = Math.min(product.stock, desiredQty);

    mergedMap.set(key, {
      productId: item.productId,
      variant,
      quantity: cappedQty,
    });
  }

  const dbItems: Array<{
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }> = [];
  const dtoItems: ICartItemDTO[] = [];

  for (const entry of mergedMap.values()) {
    const product = productMap.get(entry.productId);
    if (!product) continue;
    dbItems.push({
      product: new mongoose.Types.ObjectId(entry.productId),
      variant: entry.variant,
      quantity: entry.quantity,
    });
    dtoItems.push({
      productId: entry.productId,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || "/images/logo.svg",
      variant: entry.variant,
      quantity: entry.quantity,
      stock: product.stock,
    });
  }

  return { dbItems, dtoItems };
}

export async function getUserCart(userId: string): Promise<ICartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const normalized = await normalizeCartItems(
    cart.items.map((i) => ({
      productId: String(i.product),
      variant: i.variant,
      quantity: i.quantity,
    }))
  );

  // Persist cleaned items if any stale/inactive items were dropped
  if (normalized.dbItems.length !== cart.items.length) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: normalized.dbItems } }
    );
  }

  return normalized.dtoItems;
}

export async function replaceUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<ICartItemDTO[]> {
  await connectToDatabase();
  const { dbItems, dtoItems } = await normalizeCartItems(items);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return dtoItems;
}

export async function mergeUserCart(
  userId: string,
  localItems: CartItemInput[]
): Promise<ICartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const combined: CartItemInput[] = [
    ...(existingCart?.items.map((i) => ({
      productId: String(i.product),
      variant: i.variant,
      quantity: i.quantity,
    })) ?? []),
    ...localItems,
  ];

  const { dbItems, dtoItems } = await normalizeCartItems(combined);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return dtoItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
