"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Heart, Minus, Plus, ShoppingBag, Check } from "lucide-react";
import type { IProductDTO } from "@/types";
import { useCartStore } from "@/stores/cart.store";
import { useWishlistStore } from "@/stores/wishlist.store";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function ProductDetailClient({ product }: { product: IProductDTO }) {
  const { data: session } = useSession();
  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const { productIds, hasHydrated, toggleItem } = useWishlistStore();
  const wishlisted = hasHydrated && productIds.includes(product._id);
  const outOfStock = product.stock <= 0;

  async function handleAddToCart() {
    if (outOfStock) return;
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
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
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div className="space-y-6">
      {/* Variant Selector */}
      <div>
        <p className="text-sm font-medium text-[var(--foreground)]">
          Variant: <span className="text-[var(--muted)]">{selectedVariant}</span>
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {variants.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setSelectedVariant(v)}
              className={cn(
                "rounded-lg border px-4 py-2 text-sm font-medium transition",
                selectedVariant === v
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-white hover:border-[var(--primary)]"
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity Selector */}
      <div>
        <p className="text-sm font-medium text-[var(--foreground)]">Quantity</p>
        <div className="mt-2.5 inline-flex items-center rounded-lg border border-[var(--border)] bg-white">
          <button
            type="button"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="px-3 py-2 text-gray-700 disabled:opacity-40"
          >
            <Minus size={16} />
          </button>
          <span className="min-w-[40px] text-center text-sm font-semibold">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            disabled={outOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            aria-label="Increase quantity"
            className="px-3 py-2 text-gray-700 disabled:opacity-40"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button
          type="button"
          size="lg"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="flex-1 gap-2 sm:min-w-[200px]"
        >
          {addedFeedback ? (
            <>
              <Check size={18} /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag size={18} />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => toggleItem(product._id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={cn("gap-2", wishlisted && "border-[var(--primary)] text-[var(--primary)]")}
        >
          <Heart size={18} fill={wishlisted ? "currentColor" : "none"} />
          {wishlisted ? "Saved" : "Wishlist"}
        </Button>
      </div>
    </div>
  );
}
