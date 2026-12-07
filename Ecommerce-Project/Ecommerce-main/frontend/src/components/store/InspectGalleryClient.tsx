"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Check,
  ExternalLink,
  Heart,
  Search,
  ShoppingBag,
  Star,
  ZoomIn,
} from "lucide-react";
import type { IProductDTO } from "@/types";
import { useCartStore } from "@/stores/cart.store";
import { useWishlistStore } from "@/stores/wishlist.store";
import { Magnetic, Reveal } from "@/components/motion/LusionMotion";
import { cn } from "@/lib/utils";

export default function InspectGalleryClient({
  products,
  isFallback = false,
}: {
  products: IProductDTO[];
  isFallback?: boolean;
}) {
  const { data: session } = useSession();
  const addItem = useCartStore((s) => s.addItem);
  const { productIds, hasHydrated, toggleItem } = useWishlistStore();

  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [inStockOnly, setInStockOnly] = useState(true);

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [products]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (inStockOnly && p.stock <= 0) return false;
      if (selectedBrand !== "All" && p.brand !== selectedBrand) return false;
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedBrand, selectedCategory, inStockOnly]);

  const [selectedId, setSelectedId] = useState<string>(products[0]?._id ?? "");

  const activeProduct = useMemo(() => {
    return filtered.find((p) => p._id === selectedId) ?? filtered[0] ?? null;
  }, [filtered, selectedId]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const currentImages = activeProduct?.images?.length
    ? activeProduct.images
    : ["/images/logo.svg"];
  const safeImageIdx = activeImageIdx < currentImages.length ? activeImageIdx : 0;
  const activeImage = currentImages[safeImageIdx];

  const activeVariants =
    activeProduct && activeProduct.variants.length > 0
      ? activeProduct.variants
      : ["Standard"];
  const activeVariant = activeVariants.includes(selectedVariant)
    ? selectedVariant
    : activeVariants[0];

  const wishlisted =
    Boolean(activeProduct) && hasHydrated && productIds.includes(activeProduct!._id);

  function selectProduct(p: IProductDTO) {
    setSelectedId(p._id);
    setActiveImageIdx(0);
    setSelectedVariant(p.variants[0] || "Standard");
    setZoomOrigin(null);
    setAddedFeedback(false);
  }

  function handleZoomMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  }

  function handleAddToCart() {
    if (!activeProduct || activeProduct.stock <= 0 || isFallback) return;
    addItem({
      productId: activeProduct._id,
      name: activeProduct.name,
      price: activeProduct.price,
      image: activeProduct.images[0] || "/images/logo.svg",
      variant: activeVariant,
      quantity: 1,
      stock: activeProduct.stock,
    });

    if (session?.user) {
      const updatedItems = useCartStore.getState().items;
      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: updatedItems.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      }).catch(() => {});
    }

    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  }

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <Reveal>
        <div className="rounded-lg border border-[var(--border)] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search available garments by name, brand, or fabric..."
                className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] py-2 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-semibold text-[var(--foreground)]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[var(--primary)]"
                />
                Available In Stock Only
              </label>

              <span className="tabular-nums text-xs font-medium text-[var(--muted)]">
                {filtered.length} {filtered.length === 1 ? "piece" : "pieces"} ready
              </span>
            </div>
          </div>

          {/* Brand & Category Pills */}
          <div className="mt-4 space-y-2.5 border-t border-[var(--border)] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                Brand
              </span>
              {brands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setSelectedBrand(brand)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    selectedBrand === brand
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--border-strong)]"
                  )}
                >
                  {brand}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                Dept
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                    selectedCategory === cat
                      ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--border-strong)]"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {isFallback && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Showing local catalog preview from <code>backend/data/product.json</code> because MongoDB Atlas could not be reached. Whitelist your IP and run <code>npm run seed</code> to enable live cart &amp; product detail links.
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[var(--border)] bg-white p-12 text-center">
          <p className="font-editorial text-2xl font-semibold">
            No matching garments available
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Try clearing a brand or department filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Sticky Interactive Inspector Stage */}
          {activeProduct && (
            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-lg border border-[var(--border)] bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  <span>Live Garment Loupe</span>
                  <span className="inline-flex items-center gap-1 text-[var(--primary)]">
                    <ZoomIn size={13} /> Hover to magnify
                  </span>
                </div>

                {/* Zoomable Image Frame */}
                <div
                  onMouseMove={handleZoomMove}
                  onMouseLeave={() => setZoomOrigin(null)}
                  className="relative aspect-[3/4] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--secondary)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeImage}
                    alt={activeProduct.name}
                    style={
                      zoomOrigin
                        ? {
                            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                            transform: "scale(1.85)",
                          }
                        : undefined
                    }
                    className="h-full w-full object-cover transition-transform duration-300 ease-out"
                  />

                  <span
                    className={cn(
                      "absolute left-3 top-3 rounded-md px-2.5 py-1 text-[11px] font-semibold",
                      activeProduct.stock > 0
                        ? "bg-white/95 text-[var(--foreground)] shadow-sm"
                        : "bg-[#fdeceb] text-[#690c12]"
                    )}
                  >
                    {activeProduct.stock > 0
                      ? `${activeProduct.stock} in stock`
                      : "Out of Stock"}
                  </span>
                </div>

                {/* Thumbnail Strip */}
                {currentImages.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {currentImages.map((img, idx) => (
                      <button
                        key={img + idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={cn(
                          "h-16 w-12 shrink-0 overflow-hidden rounded border transition-all",
                          safeImageIdx === idx
                            ? "border-[var(--primary)] ring-1 ring-[var(--primary)]"
                            : "border-[var(--border)] opacity-70 hover:opacity-100"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={`${activeProduct.name} angle ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Product Details */}
                <div className="mt-5 space-y-4 border-t border-[var(--border)] pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">
                        {activeProduct.brand} · {activeProduct.category} / {activeProduct.subCategory}
                      </p>
                      <h2 className="mt-1 font-editorial text-2xl font-semibold leading-tight text-[var(--foreground)]">
                        {activeProduct.name}
                      </h2>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-xl font-semibold text-[var(--foreground)]">
                        ₹{activeProduct.price.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[var(--muted)]">
                        <Star size={12} className="fill-[var(--primary)] text-[var(--primary)]" />
                        {activeProduct.rating.toFixed(1)}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--muted)]">
                    {activeProduct.description}
                  </p>

                  {/* Variant Selector */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                      Size / Variant
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeVariants.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={cn(
                            "rounded border px-3 py-1 text-xs font-medium transition-colors",
                            activeVariant === v
                              ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                              : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]"
                          )}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Magnetic className="flex-1">
                      <button
                        type="button"
                        disabled={activeProduct.stock <= 0 || isFallback}
                        onClick={handleAddToCart}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {addedFeedback ? (
                          <>
                            <Check size={16} /> Added to Bag
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={16} /> Add to Bag
                          </>
                        )}
                      </button>
                    </Magnetic>

                    {!isFallback && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleItem(activeProduct._id)}
                          aria-label="Toggle wishlist"
                          className={cn(
                            "inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] bg-white transition-colors",
                            wishlisted
                              ? "text-[var(--primary)]"
                              : "text-[var(--muted)] hover:text-[var(--foreground)]"
                          )}
                        >
                          <Heart size={16} fill={wishlisted ? "currentColor" : "none"} />
                        </button>

                        <Link
                          href={`/products/${activeProduct._id}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--secondary)]"
                        >
                          Full Page <ExternalLink size={13} />
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Right: Available Products Grid */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {filtered.map((product) => {
                const isSelected = activeProduct?._id === product._id;
                return (
                  <button
                    key={product._id}
                    type="button"
                    data-cursor="inspect"
                    onClick={() => selectProduct(product)}
                    className={cn(
                      "group flex flex-col overflow-hidden rounded-lg border bg-white text-left transition-[border-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-0.5",
                      isSelected
                        ? "border-[var(--primary)] ring-1 ring-[var(--primary)] shadow-md"
                        : "border-[var(--border)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--secondary)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.images[0] || "/images/logo.svg"}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.06]"
                      />
                      <span className="absolute bottom-2 right-2 rounded bg-white/90 px-1.5 py-0.5 tabular-nums text-[10px] font-semibold text-[var(--foreground)]">
                        {product.stock} left
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                          {product.brand}
                        </p>
                        <p className="mt-0.5 line-clamp-1 font-editorial text-base font-semibold text-[var(--foreground)]">
                          {product.name}
                        </p>
                      </div>
                      <p className="mt-2 tabular-nums text-xs font-semibold text-[var(--primary)]">
                        ₹{product.price.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
