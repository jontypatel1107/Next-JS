import Link from "next/link";
import Container from "@/components/ui/Container";

export default function ProductNotFound() {
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border)] bg-white p-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
          404 &middot; Garment Unavailable
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Product Not Found
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          This piece may have been archived or the link is no longer active.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
          >
            Browse Catalog
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--secondary)]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </Container>
  );
}
