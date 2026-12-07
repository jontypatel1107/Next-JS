import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, User, MapPin, Package, Clock } from "lucide-react";
import { requireAdmin } from "@/backend/lib/auth-helpers";
import { getOrderById } from "@/backend/services/order.service";
import { ORDER_STATUS_LABELS } from "@/backend/lib/order-status";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import AdminOrderActions from "@/components/admin/AdminOrderActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Order | Admin",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, { user, isAdmin }] = await Promise.all([
    params,
    requireAdmin("/admin/orders"),
  ]);

  if (!isAdmin) {
    notFound();
  }

  const order = await getOrderById(id, user.id, true);
  if (!order) {
    notFound();
  }

  const customer =
    typeof order.user === "object"
      ? order.user
      : { _id: order.user, name: order.shippingAddress.fullName, email: "" };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft size={14} /> Back to Orders
          </Link>
          <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight text-slate-900">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Created{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
            {order.deliveredAt && (
              <>
                {" "}
                &middot; Delivered{" "}
                {new Date(order.deliveredAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </>
            )}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      {/* Controlled Status Transitions */}
      <AdminOrderActions orderId={order._id} currentStatus={order.status} />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Items & Audit Timeline */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Package size={16} className="text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Order Items</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="pb-2.5">Product</th>
                    <th className="pb-2.5">Variant</th>
                    <th className="pb-2.5">Qty</th>
                    <th className="pb-2.5 text-right">Price</th>
                    <th className="pb-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <tr key={`${item.product}-${item.variant}-${idx}`}>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image || "/images/logo.svg"}
                            alt={item.name}
                            className="h-11 w-9 rounded border border-slate-200 bg-slate-100 object-cover"
                          />
                          <Link
                            href={`/products/${item.product}`}
                            className="font-medium text-slate-900 hover:text-blue-600 hover:underline"
                          >
                            {item.name}
                          </Link>
                        </div>
                      </td>
                      <td className="py-3 text-slate-600">{item.variant}</td>
                      <td className="py-3 tabular-nums">{item.quantity}</td>
                      <td className="py-3 text-right tabular-nums text-slate-600">
                        ₹{item.price.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 text-right tabular-nums font-semibold text-slate-900">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{order.subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping Fee</span>
                <span className="tabular-nums">
                  {order.shippingFee === 0 ? "Free" : `₹${order.shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Order Total (COD)</span>
                <span className="tabular-nums">₹{order.total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Clock size={16} className="text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Status History</h2>
            </div>

            <ol className="relative ml-2 space-y-4 border-l border-slate-200 pl-6">
              {[...order.statusHistory].reverse().map((entry, idx) => (
                <li key={`${entry.status}-${entry.changedAt}-${idx}`} className="relative">
                  <span
                    className={`absolute -left-[29px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                      idx === 0 ? "bg-blue-600" : "bg-slate-300"
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {ORDER_STATUS_LABELS[entry.status] ?? entry.status}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {entry.role}
                      </span>
                    </div>
                    <time className="tabular-nums text-xs text-slate-500">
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
                    <p className="mt-1 text-xs text-slate-600">{entry.note}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right: Customer & Shipping */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex items-center gap-2">
              <User size={16} className="text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Customer</h2>
            </div>
            <p className="text-sm font-semibold text-slate-900">{customer.name}</p>
            {customer.email && (
              <p className="mt-0.5 text-xs text-slate-500">{customer.email}</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex items-center gap-2">
              <MapPin size={16} className="text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Shipping Address</h2>
            </div>
            <div className="space-y-1 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
              </p>
              <p className="pt-1 text-xs font-medium text-slate-700">
                Phone: {order.shippingAddress.phone}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
