import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAdminDashboardStats } from "@/backend/services/stats.service";
import AdminRevenueCards from "@/components/admin/AdminRevenueCards";
import AdminRevenueChart from "@/components/admin/AdminRevenueChart";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import type { OrderStatus } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Operations Dashboard | Admin",
};

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total, href: "/admin/orders?status=ALL", accent: "text-slate-900" },
    { label: "Pending", value: stats.orders.pending, href: "/admin/orders?status=PENDING", accent: "text-amber-700" },
    { label: "In Progress", value: stats.orders.inProgress, href: "/admin/orders?status=CONFIRMED", accent: "text-blue-700" },
    { label: "Delivered", value: stats.orders.delivered, href: "/admin/orders?status=DELIVERED", accent: "text-emerald-700" },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected, href: "/admin/orders?status=CANCELLED", accent: "text-red-700" },
    { label: "Return Requests", value: stats.orders.returnRequested, href: "/admin/orders?status=RETURN_REQUESTED", accent: "text-orange-700" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B84426]">
            Thread &amp; Form &middot; Analytics
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold tracking-tight text-stone-900">
            Operations Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
          >
            Review Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-xl bg-[#B84426] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#96341b]"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Revenue Ledger Cards */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Revenue Ledger (COD Delivered &minus; Returned)
        </h2>
        <Suspense
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-xl bg-white" />
              ))}
            </div>
          }
        >
          <AdminRevenueCards />
        </Suspense>
      </section>

      {/* Order Pipeline */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Order Pipeline
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {orderCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className={`mt-1.5 tabular-nums text-2xl font-bold ${card.accent}`}>
                {card.value}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7-Day Chart */}
      <Suspense fallback={<div className="h-56 animate-pulse rounded-xl bg-white" />}>
        <AdminRevenueChart />
      </Suspense>

      {/* Recent Orders + Inventory Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-sans text-base font-bold text-slate-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders?status=ALL"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-2.5">Order #</th>
                    <th className="px-3 py-2.5">Customer</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono text-xs font-semibold">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-slate-900 hover:text-blue-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{order.customerName}</td>
                      <td className="px-3 py-3">
                        <OrderStatusBadge status={order.status as OrderStatus} />
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums font-semibold">
                        ₹{order.total.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Active Products</p>
              <p className="mt-1 tabular-nums text-2xl font-bold text-slate-900">
                {stats.totalProducts}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Customers</p>
              <p className="mt-1 tabular-nums text-2xl font-bold text-slate-900">
                {stats.totalCustomers}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-sans text-base font-bold text-slate-900">
              Low Stock Alerts (&le; 5)
            </h2>
            {stats.lowStockProducts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">All products well stocked.</p>
            ) : (
              <ul className="mt-3 space-y-2.5 text-sm">
                {stats.lowStockProducts.map((item) => (
                  <li
                    key={item._id}
                    className="flex items-center justify-between gap-2"
                  >
                    <Link
                      href={`/admin/products/${item._id}/edit`}
                      className="truncate font-medium text-slate-800 hover:text-blue-600 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <span className="tabular-nums shrink-0 rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                      {item.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
