import mongoose from "mongoose";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { Product, type IProduct } from "@/backend/models/Product";
import { Order } from "@/backend/models/Order";
import type { IProductDTO } from "@/types";
import type { ProductInput } from "@/backend/validations/product";

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

function serializeProduct(doc: IProduct | (Record<string, unknown> & { _id: unknown })): IProductDTO {
  const raw = doc as unknown as Record<string, unknown>;
  return {
    _id: String(raw._id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: String(raw.category ?? ""),
    subCategory: String(raw.subCategory ?? ""),
    brand: String(raw.brand ?? ""),
    images: Array.isArray(raw.images) ? raw.images.map(String) : [],
    variants: Array.isArray(raw.variants) ? raw.variants.map(String) : ["Standard"],
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : undefined,
    updatedAt: raw.updatedAt ? new Date(String(raw.updatedAt)).toISOString() : undefined,
  };
}

export async function getProducts(options: ProductQueryOptions = {}) {
  await connectToDatabase();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
  } = options;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }

  if (category) {
    filter.category = category.toLowerCase();
  }
  if (subCategory) {
    filter.subCategory = subCategory.toLowerCase();
  }
  if (brand) {
    filter.brand = new RegExp(`^${escapeRegex(brand)}$`, "i");
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "price_asc") sortObj = { price: 1 };
  else if (sort === "price_desc") sortObj = { price: -1 };
  else if (sort === "rating") sortObj = { rating: -1, numReviews: -1 };

  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, Math.min(48, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map(serializeProduct),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getFeaturedProducts(limit: number = 4): Promise<IProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ rating: -1, numReviews: -1 })
    .limit(limit)
    .lean();
  return docs.map(serializeProduct);
}

export async function getNewArrivals(limit: number = 4): Promise<IProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(serializeProduct);
}

export async function getProductById(
  id: string,
  includeInactive: boolean = false
): Promise<IProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  await connectToDatabase();
  const query: Record<string, unknown> = { _id: id };
  if (!includeInactive) {
    query.isActive = true;
  }
  const doc = await Product.findOne(query).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit: number = 4
): Promise<IProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({
    isActive: true,
    category: category.toLowerCase(),
    _id: { $ne: productId },
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();
  return docs.map(serializeProduct);
}

export async function getProductFilterFacets() {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .select("category subCategory brand")
    .lean();

  const categoryMap = new Map<string, Set<string>>();
  const brandSet = new Set<string>();

  for (const doc of docs) {
    const cat = String(doc.category);
    const sub = String(doc.subCategory);
    if (!categoryMap.has(cat)) categoryMap.set(cat, new Set());
    if (sub) categoryMap.get(cat)!.add(sub);
    if (doc.brand) brandSet.add(String(doc.brand));
  }

  return {
    categories: Array.from(categoryMap.entries()).map(([name, subs]) => ({
      name,
      subCategories: Array.from(subs).sort(),
    })),
    brands: Array.from(brandSet).sort(),
  };
}

export async function getTopProductIdsForStaticParams(limit: number = 20): Promise<string[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true }).select("_id").limit(limit).lean();
    return docs.map((d) => String(d._id));
  } catch {
    return [];
  }
}

export async function createProduct(input: ProductInput): Promise<IProductDTO> {
  await connectToDatabase();
  const created = await Product.create({
    ...input,
    category: input.category.toLowerCase(),
    subCategory: input.subCategory.toLowerCase(),
  });
  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<IProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const updateData: Record<string, unknown> = { ...input };
  if (typeof updateData.category === "string") {
    updateData.category = updateData.category.toLowerCase();
  }
  if (typeof updateData.subCategory === "string") {
    updateData.subCategory = updateData.subCategory.toLowerCase();
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).lean();

  return updated ? serializeProduct(updated) : null;
}

export async function deleteProduct(id: string): Promise<{
  deleted: boolean;
  softDeleted: boolean;
} | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) return null;

  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { deleted: true, softDeleted: true };
  }

  await Product.findByIdAndDelete(id);
  return { deleted: true, softDeleted: false };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
