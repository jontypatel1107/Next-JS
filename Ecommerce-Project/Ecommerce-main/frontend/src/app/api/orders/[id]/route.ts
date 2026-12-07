import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import { getOrderById } from "@/backend/services/order.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  try {
    const order = await getOrderById(id, user.id, user.role === "ADMIN");
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load order." },
      { status: 500 }
    );
  }
}
