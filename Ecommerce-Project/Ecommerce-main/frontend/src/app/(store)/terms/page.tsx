import type { Metadata } from "next";
import Container from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[var(--border)] bg-white p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
            Policies
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight">
            Terms &amp; Conditions
          </h1>
        </div>
        <section className="space-y-2 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            1. Orders &amp; Cash on Delivery
          </h2>
          <p>
            All orders placed on Thread &amp; Form are processed with Cash on Delivery
            (COD). Order totals, including applicable shipping fees (free above ₹999,
            otherwise ₹49), are computed on the server at checkout.
          </p>
        </section>
        <section className="space-y-2 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            2. Cancellations
          </h2>
          <p>
            You may cancel an order while its status is Pending or Confirmed. Once an
            order has been shipped, it can no longer be cancelled.
          </p>
        </section>
        <section className="space-y-2 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            3. Returns
          </h2>
          <p>
            Return requests may be submitted within 7 days of delivery from your Order
            Details page. Approved returns restore item stock and record a refund in
            the revenue ledger.
          </p>
        </section>
      </div>
    </Container>
  );
}
