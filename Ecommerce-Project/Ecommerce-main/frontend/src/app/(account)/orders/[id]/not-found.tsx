import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-10 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
        404 &middot; Order Not Found
      </p>
      <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[var(--foreground)]">
        We couldn&apos;t locate that order
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        The order may not exist, or you do not have permission to view it.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/orders"
          className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
        >
          View My Orders
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--secondary)]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
