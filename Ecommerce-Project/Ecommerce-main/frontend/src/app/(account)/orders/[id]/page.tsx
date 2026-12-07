import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MapPin, Package, Clock, CreditCard } from "lucide-react";
import { requireUser } from "@/backend/lib/auth-helpers";
import { getOrderById } from "@/backend/services/order.service";
import { ORDER_STATUS_LABELS } from "@/backend/lib/order-status";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import UserOrderActions from "@/components/orders/UserOrderActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Details",
};

export default async function OrderDetailPage({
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--primary)]"
          >
            <ArrowLeft size={14} /> Back to My Orders
          </Link>
          <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight">
            Order {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Allowed User Actions (Cancel / Request Return) */}
      <UserOrderActions
        orderId={order._id}
        currentStatus={order.status}
        deliveredAt={order.deliveredAt}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Items & Timeline */}
        <div className="space-y-6 lg:col-span-2">
          {/* Items */}
          <div className="rounded-xl border border-[var(--border)] bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Package size={16} className="text-[var(--primary)]" />
              <h2 className="font-editorial text-xl font-semibold">
                Items Ordered ({order.items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
            </div>

            <div className="divide-y divide-[var(--border)]">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.product}-${item.variant}-${idx}`}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <Link
                    href={`/products/${item.product}`}
                    className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--secondary)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image || "/images/logo.svg"}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product}`}
                      className="font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      Size / Variant: <span className="font-medium">{item.variant}</span> &middot; Qty: {item.quantity}
                    </p>
                    <p className="mt-1 tabular-nums text-xs text-[var(--muted)]">
                      ₹{item.price.toLocaleString("en-IN")} each
                    </p>
                  </div>

                  <p className="tabular-nums text-sm font-semibold text-[var(--foreground)]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Status Timeline */}
          <div className="rounded-xl border border-[var(--border)] bg-white p-6">
            <div className="mb-5 flex items-center gap-2">
              <Clock size={16} className="text-[var(--primary)]" />
              <h2 className="font-editorial text-xl font-semibold">
                Status Timeline
              </h2>
            </div>

            <ol className="relative ml-2 space-y-5 border-l border-[var(--border)] pl-6">
              {[...order.statusHistory].reverse().map((entry, idx) => (
                <li key={`${entry.status}-${entry.changedAt}-${idx}`} className="relative">
                  <span
                    className={`absolute -left-[29px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                      idx === 0 ? "bg-[var(--primary)]" : "bg-[var(--border-strong)]"
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--foreground)]">
                        {ORDER_STATUS_LABELS[entry.status] ?? entry.status}
                      </span>
                      <span className="rounded bg-[var(--secondary)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                        {entry.role}
                      </span>
                    </div>
                    <time className="tabular-nums text-xs text-[var(--muted)]">
                      {new Date(entry.changedAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                  {entry.note && (
                    <p className="mt-1 text-xs text-[var(--muted)]">{entry.note}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right: Shipping & Summary */}
        <div className="space-y-6">
          <div className="rounded-xl border border-[var(--border)] bg-white p-6">
            <div className="mb-3 flex items-center gap-2">
              <MapPin size={16} className="text-[var(--primary)]" />
              <h2 className="font-editorial text-lg font-semibold">
                Delivery Address
              </h2>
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

          <div className="rounded-xl border border-[var(--border)] bg-white p-6">
            <div className="mb-3 flex items-center gap-2">
              <CreditCard size={16} className="text-[var(--primary)]" />
              <h2 className="font-editorial text-lg font-semibold">
                Payment Summary
              </h2>
            </div>

            <div className="space-y-2.5 border-b border-[var(--border)] pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Method</span>
                <span className="font-medium">Cash on Delivery</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Subtotal</span>
                <span className="tabular-nums font-medium">
                  ₹{order.subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Shipping</span>
                <span className="tabular-nums font-medium">
                  {order.shippingFee === 0 ? "Free" : `₹${order.shippingFee}`}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-base font-bold">
              <span>Total</span>
              <span className="tabular-nums">₹{order.total.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
