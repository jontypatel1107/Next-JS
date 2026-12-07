import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Package, MapPin, ArrowRight } from "lucide-react";
import { requireUser } from "@/backend/lib/auth-helpers";
import { getOrderById } from "@/backend/services/order.service";
import ClearCartOnMount from "@/components/cart/ClearCartOnMount";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([
    params,
    requireUser("/orders"),
  ]);

  const order = await getOrderById(id, user.id, user.role === "ADMIN");
  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ClearCartOnMount />

      <div className="rounded-2xl border border-[var(--border)] bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 size={30} strokeWidth={1.75} />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
          Order Placed Successfully
        </p>
        <h1 className="mt-1.5 font-editorial text-3xl font-semibold tracking-tight">
          Thank you for shopping with Thread &amp; Form
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Your Cash on Delivery order has been received and is awaiting confirmation.
        </p>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-5 py-3 text-sm">
          <span className="text-[var(--muted)]">Order Number:</span>
          <span className="font-mono font-semibold text-[var(--foreground)]">
            {order.orderNumber}
          </span>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/orders/${order._id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
          >
            View Order <ArrowRight size={15} />
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center rounded-lg border border-[var(--border)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--secondary)]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
          <div className="mb-3 flex items-center gap-2">
            <Package size={16} className="text-[var(--primary)]" />
            <h2 className="font-editorial text-lg font-semibold">Order Items</h2>
          </div>
          <ul className="divide-y divide-[var(--border)] text-sm">
            {order.items.map((item, idx) => (
              <li
                key={`${item.product}-${item.variant}-${idx}`}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {item.variant} &times; {item.quantity}
                  </p>
                </div>
                <span className="tabular-nums font-semibold">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-[var(--border)] pt-3 text-base font-bold">
            <span>Total (COD)</span>
            <span className="tabular-nums">₹{order.total.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
          <div className="mb-3 flex items-center gap-2">
            <MapPin size={16} className="text-[var(--primary)]" />
            <h2 className="font-editorial text-lg font-semibold">Shipping Address</h2>
          </div>
          <div className="space-y-1 text-sm text-[var(--muted)]">
            <p className="font-semibold text-[var(--foreground)]">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="pt-1 text-xs">Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
