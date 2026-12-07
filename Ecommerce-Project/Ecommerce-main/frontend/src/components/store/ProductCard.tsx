"use client";

import Link from "next/link";
import { Heart, Star, ArrowUpRight } from "lucide-react";
import type { IProductDTO } from "@/types";
import { useWishlistStore } from "@/stores/wishlist.store";
import { cn } from "@/lib/utils";

export default function ProductCard({ product }: { product: IProductDTO }) {
  const { productIds, hasHydrated, toggleItem } = useWishlistStore();
  const wishlisted = hasHydrated && productIds.includes(product._id);
  const imageUrl = product.images[0] || "/images/logo.svg";
  const secondaryImageUrl = product.images[1];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-2.5 transition-[border-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-1 hover:border-[var(--primary)]/50 hover:shadow-[0_20px_38px_-20px_rgba(184,68,38,0.28)]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[var(--secondary)]">
        <Link
          href={`/products/${product._id}`}
          data-cursor="inspect"
          className="relative block h-full w-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={product.name}
            className={cn(
              "h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.06]",
              secondaryImageUrl &&
                "transition-[transform,opacity] duration-700 group-hover:opacity-0"
            )}
          />
          {secondaryImageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={secondaryImageUrl}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.06] group-hover:opacity-100"
            />
          )}
        </Link>

        <button
          type="button"
          onClick={() => toggleItem(product._id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-white/95 backdrop-blur-sm transition-colors",
            wishlisted
              ? "border-[var(--primary)] text-[var(--primary)]"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          )}
        >
          <Heart
            size={15}
            strokeWidth={1.75}
            fill={wishlisted ? "currentColor" : "none"}
          />
        </button>

        {product.stock <= 0 ? (
          <span className="absolute left-2.5 top-2.5 rounded-lg bg-red-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-red-700">
            Sold Out
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-2.5 top-2.5 rounded-lg bg-amber-50/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-800">
            Only {product.stock} left
          </span>
        ) : null}

        <Link
          href={`/products/${product._id}`}
          className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex translate-y-2 items-center gap-1 rounded-lg bg-[#141413]/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100"
        >
          Inspect Piece <ArrowUpRight size={12} />
        </Link>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-[var(--secondary)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground)]">
            {product.brand}
          </span>
          <div className="flex items-center gap-1 text-xs">
            <Star
              size={12}
              strokeWidth={1.75}
              className="fill-[#D4944E] text-[#D4944E]"
            />
            <span className="tabular-nums font-semibold text-[var(--foreground)]">
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-2 line-clamp-1 font-editorial text-base font-bold tracking-tight text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
        >
          {product.name}
        </Link>

        <p className="mt-0.5 text-xs capitalize text-[var(--muted)]">
          {product.category} &middot; {product.subCategory}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
          <span className="tabular-nums text-base font-bold text-[var(--foreground)]">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] transition-colors hover:text-[var(--primary-hover)]"
          >
            View <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
