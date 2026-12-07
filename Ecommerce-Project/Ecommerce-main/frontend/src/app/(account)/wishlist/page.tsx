"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/stores/wishlist.store";
import type { IProductDTO } from "@/types";

export default function WishlistPage() {
  const { productIds, hasHydrated, removeItem } = useWishlistStore();
  const [products, setProducts] = useState<IProductDTO[]>([]);
  const [fetchedKey, setFetchedKey] = useState<string>("");

  const currentKey = hasHydrated ? productIds.join(",") : "";

  useEffect(() => {
    if (!hasHydrated || productIds.length === 0) return;

    let cancelled = false;
    const key = productIds.join(",");

    async function loadWishlist() {
      try {
        const res = await fetch(`/api/products?ids=${encodeURIComponent(key)}`);
        const data = res.ok ? await res.json() : { products: [] };
        if (!cancelled) {
          setProducts(data.products ?? []);
          setFetchedKey(key);
        }
      } catch {
        if (!cancelled) {
          setFetchedKey(key);
        }
      }
    }

    loadWishlist();
    return () => {
      cancelled = true;
    };
  }, [hasHydrated, productIds]);

  const visibleProducts =
    productIds.length === 0
      ? []
      : products.filter((p) => productIds.includes(p._id));
  const loading = hasHydrated && productIds.length > 0 && fetchedKey !== currentKey;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">My Wishlist</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Saved Thread &amp; Form pieces ready whenever you are.
        </p>
      </div>

      {!hasHydrated || loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-xl bg-white" />
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-white p-12 text-center">
          <Heart className="mx-auto text-[var(--muted)]" size={36} />
          <h2 className="mt-3 text-base font-semibold">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)]"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-white"
            >
              <Link
                href={`/products/${product._id}`}
                className="aspect-[4/3] overflow-hidden bg-[var(--surface-warm)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0] || "/images/logo.svg"}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link
                  href={`/products/${product._id}`}
                  className="font-semibold hover:text-[var(--primary)]"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <Link
                    href={`/products/${product._id}`}
                    className="text-xs font-semibold text-[var(--primary)] hover:underline"
                  >
                    View Product →
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeItem(product._id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
