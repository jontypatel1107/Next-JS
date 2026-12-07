import { connectToDatabase } from "@/backend/lib/mongodb";
import { Order } from "@/backend/models/Order";
import { Product } from "@/backend/models/Product";
import { User } from "@/backend/models/User";
import { Review } from "@/backend/models/Review";
import { RevenueEntry } from "@/backend/models/RevenueEntry";
import { getRevenueDateRanges } from "@/backend/lib/date-ranges";

async function sumRevenueInRange(start?: Date, end?: Date): Promise<number> {
  const match: Record<string, unknown> = {};
  if (start || end) {
    const createdAt: Record<string, Date> = {};
    if (start) createdAt.$gte = start;
    if (end) createdAt.$lt = end;
    match.createdAt = createdAt;
  }

  const result = await RevenueEntry.aggregate([
    ...(Object.keys(match).length > 0 ? [{ $match: match }] : []),
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return result[0]?.total ?? 0;
}

export async function getAdminRevenueStats() {
  await connectToDatabase();
  const ranges = getRevenueDateRanges();

  const [today, yesterday, thisWeek, lastWeek, total] = await Promise.all([
    sumRevenueInRange(ranges.today.start, ranges.today.end),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(ranges.thisWeek.start, ranges.thisWeek.end),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    sumRevenueInRange(),
  ]);

  return {
    today,
    yesterday,
    thisWeek,
    lastWeek,
    total,
  };
}

export async function getLast7DaysRevenue(): Promise<
  Array<{ date: string; label: string; amount: number }>
> {
  await connectToDatabase();
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);

  const rows = await RevenueEntry.aggregate([
    { $match: { createdAt: { $gte: start } } },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        total: { $sum: "$amount" },
      },
    },
  ]);

  const map = new Map<string, number>(
    rows.map((r) => [String(r._id), Number(r.total)])
  );

  const result: Array<{ date: string; label: string; amount: number }> = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-IN", { weekday: "short" });
    result.push({
      date: key,
      label,
      amount: map.get(key) ?? 0,
    });
  }
  return result;
}

export async function getAdminDashboardStats() {
  await connectToDatabase();

  const [
    orderStatusCounts,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .select("name stock price category")
      .sort({ stock: 1 })
      .limit(6)
      .lean(),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const countMap = new Map<string, number>();
  let totalOrders = 0;
  for (const row of orderStatusCounts) {
    countMap.set(String(row._id), Number(row.count));
    totalOrders += Number(row.count);
  }

  return {
    orders: {
      total: totalOrders,
      pending: countMap.get("PENDING") ?? 0,
      inProgress:
        (countMap.get("CONFIRMED") ?? 0) + (countMap.get("SHIPPED") ?? 0),
      delivered: countMap.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countMap.get("CANCELLED") ?? 0) + (countMap.get("REJECTED") ?? 0),
      returnRequested: countMap.get("RETURN_REQUESTED") ?? 0,
    },
    totalProducts,
    totalCustomers,
    lowStockProducts: lowStockProducts.map((p) => ({
      _id: String(p._id),
      name: String(p.name),
      stock: Number(p.stock),
      price: Number(p.price),
      category: String(p.category),
    })),
    recentOrders: recentOrders.map((o) => {
      const userObj = o.user as unknown as { name?: string; email?: string } | null;
      return {
        _id: String(o._id),
        orderNumber: String(o.orderNumber),
        customerName: userObj?.name ?? o.shippingAddress?.fullName ?? "Customer",
        total: Number(o.total),
        status: String(o.status),
        createdAt: new Date(o.createdAt).toISOString(),
      };
    }),
  };
}

export async function getAllUsersAdmin() {
  await connectToDatabase();
  const [users, orderCounts] = await Promise.all([
    User.find({}).select("name email role createdAt").sort({ createdAt: -1 }).lean(),
    Order.aggregate([{ $group: { _id: "$user", count: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(orderCounts.map((r) => [String(r._id), Number(r.count)]));

  return users.map((u) => ({
    _id: String(u._id),
    name: String(u.name),
    email: String(u.email),
    role: String(u.role),
    orderCount: countMap.get(String(u._id)) ?? 0,
    createdAt: new Date(u.createdAt).toISOString(),
  }));
}

export async function getAllReviewsAdmin() {
  await connectToDatabase();
  const docs = await Review.find({})
    .populate("product", "name")
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => {
    const prod = doc.product as unknown as { _id?: unknown; name?: string } | null;
    const usr = doc.user as unknown as { name?: string; email?: string } | null;
    return {
      _id: String(doc._id),
      productId: String(prod?._id ?? doc.product),
      productName: prod?.name ?? "Deleted Product",
      userName: usr?.name ?? "Customer",
      userEmail: usr?.email ?? "",
      rating: Number(doc.rating),
      comment: String(doc.comment),
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  });
}
