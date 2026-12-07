"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { useCartStore } from "@/stores/cart.store";
import { calculateOrderTotals, FREE_SHIPPING_THRESHOLD } from "@/backend/lib/pricing";

export default function CartPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    items,
    hasHydrated,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  function syncWithServer() {
    if (!session?.user) return;
    const latest = useCartStore.getState().items;
    fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: latest.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    }).catch(() => {});
  }

  function handleCheckout() {
    if (!session?.user) {
      router.push("/login?callbackUrl=/checkout");
      return;
    }
    router.push("/checkout");
  }

  if (!hasHydrated) {
    return (
      <Container className="py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--secondary)]" />
      </Container>
    );
  }

  const { subtotal, shippingFee, total } = calculateOrderTotals(items);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <Container className="py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
            Your Garment Bag
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
            Shopping Bag
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Review your selected garments before proceeding to Cash on Delivery checkout.
          </p>
        </div>
        {items.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              clearCart();
              syncWithServer();
            }}
          >
            Clear Bag
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-14 text-center">
          <ShoppingBag className="mx-auto text-[var(--primary)]" size={40} strokeWidth={1.5} />
          <h2 className="mt-4 font-editorial text-2xl font-semibold">Your bag is empty</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Explore our latest garments and add items to your bag.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-full bg-[var(--primary)] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {/* Free shipping meter */}
            <div className="rounded-xl border border-[var(--border)] bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="inline-flex items-center gap-2 text-[var(--foreground)]">
                  <Truck size={15} className="text-[var(--primary)]" />
                  {subtotal >= FREE_SHIPPING_THRESHOLD
                    ? "You have unlocked complimentary insured shipping!"
                    : `Add ₹${(FREE_SHIPPING_THRESHOLD - subtotal).toLocaleString("en-IN")} more for free shipping`}
                </span>
                <span className="tabular-nums text-[var(--muted)]">
                  {freeShippingProgress}%
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--secondary)]">
                <div
                  className="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--secondary)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-editorial text-lg font-semibold hover:text-[var(--primary)]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Size / Variant: <span className="font-semibold">{item.variant}</span>
                  </p>
                  <p className="mt-1 tabular-nums text-sm font-medium">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--background)]">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() => {
                        decreaseQuantity(item.productId, item.variant);
                        syncWithServer();
                      }}
                      aria-label="Decrease quantity"
                      className="px-2.5 py-1.5 disabled:opacity-40"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-[32px] text-center tabular-nums text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() => {
                        increaseQuantity(item.productId, item.variant);
                        syncWithServer();
                      }}
                      aria-label="Increase quantity"
                      className="px-2.5 py-1.5 disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <p className="min-w-[84px] text-right tabular-nums font-bold">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      removeItem(item.productId, item.variant);
                      syncWithServer();
                    }}
                    aria-label={`Remove ${item.name}`}
                    className="text-[var(--muted)] transition hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="h-fit rounded-2xl border border-[var(--border)] bg-white p-6">
            <h2 className="font-editorial text-xl font-semibold">Order Summary</h2>
            <div className="mt-4 space-y-3 border-b border-[var(--border)] pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Subtotal</span>
                <span className="tabular-nums font-medium">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Shipping</span>
                <span className="tabular-nums font-medium">
                  {shippingFee === 0 ? "Free" : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Payment</span>
                <span className="font-medium text-[var(--primary)]">Cash on Delivery</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-base font-bold">
              <span>Total</span>
              <span className="tabular-nums">₹{total.toLocaleString("en-IN")}</span>
            </div>

            <Button
              type="button"
              size="lg"
              onClick={handleCheckout}
              className="mt-6 w-full rounded-full"
            >
              Proceed to Checkout
            </Button>
          </div>
        </div>
      )}
    </Container>
  );
}
