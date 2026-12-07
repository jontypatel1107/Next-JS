import Link from "next/link";
import { Store } from "lucide-react";
import { requireAdmin } from "@/backend/lib/auth-helpers";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { Order } from "@/backend/models/Order";
import AdminSidebarNav from "@/components/admin/AdminSidebarNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAdmin } = await requireAdmin("/admin");

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F5F9] px-4 text-center">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-red-600">
            403 &middot; Restricted
          </p>
          <h1 className="mt-2 font-sans text-2xl font-bold text-slate-900">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your account ({user.email}) does not have administrator privileges.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  let pendingCount = 0;
  try {
    await connectToDatabase();
    pendingCount = await Order.countDocuments({ status: "PENDING" });
  } catch {
    pendingCount = 0;
  }

  return (
    <div className="flex min-h-screen bg-[#F6F5F2] text-stone-900">
      {/* Studio Charcoal Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#141413] text-stone-100 md:flex">
        <div className="border-b border-white/10 px-6 py-5">
          <p className="font-editorial text-lg font-bold tracking-tight text-white">
            Thread &amp; Form
          </p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4944E]">
            Operations Console
          </p>
        </div>

        <AdminSidebarNav pendingCount={pendingCount} />

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-stone-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Store size={15} strokeWidth={1.75} />
            Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3 md:hidden">
            <Link href="/admin" className="text-sm font-bold text-stone-900">
              Admin
            </Link>
            <Link href="/admin/orders" className="text-xs font-medium text-stone-600 hover:text-stone-900">
              Orders
            </Link>
            <Link href="/admin/products" className="text-xs font-medium text-stone-600 hover:text-stone-900">
              Products
            </Link>
            <Link href="/admin/users" className="text-xs font-medium text-stone-600 hover:text-stone-900">
              Users
            </Link>
            <Link href="/admin/reviews" className="text-xs font-medium text-stone-600 hover:text-stone-900">
              Reviews
            </Link>
            <Link href="/" className="text-xs font-semibold text-[#B84426]">
              Store
            </Link>
          </div>
          <p className="hidden text-xs font-semibold uppercase tracking-[0.14em] text-stone-500 md:block">
            Thread &amp; Form &middot; Merchant Control Plane
          </p>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-md bg-[#B84426] px-2.5 py-1 text-[11px] font-semibold text-white">
              ADMIN
            </span>
            <span className="hidden max-w-[200px] truncate font-medium text-stone-600 sm:inline">
              {user.email}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
