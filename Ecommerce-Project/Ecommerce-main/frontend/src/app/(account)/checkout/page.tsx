import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/backend/lib/auth-helpers";
import { getUserCart } from "@/backend/services/cart.service";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const items = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Checkout</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Enter your delivery address and confirm your Cash on Delivery order.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-white p-12 text-center">
          <p className="font-semibold">Your cart is empty</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Add products to your cart before checking out.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)]"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <CheckoutForm items={items} defaultName={user.name ?? ""} />
      )}
    </div>
  );
}
