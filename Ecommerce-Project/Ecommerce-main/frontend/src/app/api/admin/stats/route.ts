import { NextResponse } from "next/server";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import {
  getAdminDashboardStats,
  getAdminRevenueStats,
} from "@/backend/services/stats.service";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const [dashboard, revenue] = await Promise.all([
      getAdminDashboardStats(),
      getAdminRevenueStats(),
    ]);
    return NextResponse.json({ dashboard, revenue }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load admin statistics." },
      { status: 500 }
    );
  }
}
