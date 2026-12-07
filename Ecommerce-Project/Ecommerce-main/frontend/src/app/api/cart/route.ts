import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/backend/lib/auth-helpers";
import {
  getUserCart,
  mergeUserCart,
  replaceUserCart,
} from "@/backend/services/cart.service";

const cartBodySchema = z.object({
  action: z.enum(["replace", "merge"]).optional().default("replace"),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variant: z.string().default("Standard"),
      quantity: z.coerce.number().int().min(1),
    })
  ),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await getUserCart(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load cart." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  const parsed = cartBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid cart payload.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const items =
      parsed.data.action === "merge"
        ? await mergeUserCart(user.id, parsed.data.items)
        : await replaceUserCart(user.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update cart." },
      { status: 500 }
    );
  }
}
