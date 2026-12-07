import Link from "next/link";
import type { Metadata } from "next";
import { Package, Heart, MessageSquare, ShieldCheck } from "lucide-react";
import { requireUser } from "@/backend/lib/auth-helpers";
import { connectToDatabase } from "@/backend/lib/mongodb";
import { User } from "@/backend/models/User";
import { Order } from "@/backend/models/Order";
import { Review } from "@/backend/models/Review";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Profile",
};

export default async function AccountProfilePage() {
  const sessionUser = await requireUser("/account");
  await connectToDatabase();

  const [dbUser, orderCount, reviewCount] = await Promise.all([
    User.findById(sessionUser.id)
      .select("name email role createdAt")
      .lean<{ name: string; email: string; role: string; createdAt?: Date } | null>(),
    Order.countDocuments({ user: sessionUser.id }),
    Review.countDocuments({ user: sessionUser.id }),
  ]);

  const name = dbUser?.name ?? sessionUser.name ?? "Member";
  const email = dbUser?.email ?? sessionUser.email ?? "";
  const role = dbUser?.role ?? sessionUser.role ?? "USER";
  const joined = dbUser?.createdAt
    ? new Date(dbUser.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Active Member";

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border)] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
          Member Dossier
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage your Thread &amp; Form membership details, orders, and saved pieces.
        </p>
      </div>

      {/* Profile Details */}
      <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Account Holder
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[var(--foreground)]">
              {name}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--muted)]">{email}</p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground)]">
            <ShieldCheck size={14} className="text-[var(--primary)]" />
            {role === "ADMIN" ? "Store Admin" : "Member"}
          </span>
        </div>

        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              Member Since
            </dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">{joined}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              Payment Preference
            </dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">
              Cash on Delivery (COD)
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              Concierge Support
            </dt>
            <dd className="mt-1 font-medium text-[var(--foreground)]">
              concierge@threadandform.store
            </dd>
          </div>
        </dl>
      </div>

      {/* Activity Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/orders"
          className="group rounded-2xl border border-[var(--border)] bg-white p-5 transition-colors hover:border-[var(--primary)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              Orders Placed
            </span>
            <Package size={16} className="text-[var(--primary)]" />
          </div>
          <p className="mt-2 tabular-nums font-editorial text-3xl font-semibold">
            {orderCount}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)] group-hover:text-[var(--primary)]">
            View order history &rarr;
          </p>
        </Link>

        <Link
          href="/wishlist"
          className="group rounded-2xl border border-[var(--border)] bg-white p-5 transition-colors hover:border-[var(--primary)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              Saved Wishlist
            </span>
            <Heart size={16} className="text-[var(--primary)]" />
          </div>
          <p className="mt-2 font-editorial text-3xl font-semibold">Saved</p>
          <p className="mt-1 text-xs text-[var(--muted)] group-hover:text-[var(--primary)]">
            Open wishlist &rarr;
          </p>
        </Link>

        <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
              Verified Reviews
            </span>
            <MessageSquare size={16} className="text-[var(--primary)]" />
          </div>
          <p className="mt-2 tabular-nums font-editorial text-3xl font-semibold">
            {reviewCount}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Submitted on delivered orders
          </p>
        </div>
      </div>

      {role === "ADMIN" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--primary)]/30 bg-white p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">
              Administrator Access
            </p>
            <p className="mt-0.5 text-sm text-[var(--muted)]">
              Manage store inventory, revenue ledger, and customer order transitions.
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-full bg-[var(--primary)] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] !text-white transition-colors hover:bg-[var(--primary-hover)]"
          >
            Open Admin Console
          </Link>
        </div>
      )}
    </div>
  );
}
