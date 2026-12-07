"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart.store";

export default function ClearCartOnMount() {
  const clearCart = useCartStore((s) => s.clearCart);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  useEffect(() => {
    if (hasHydrated) {
      clearCart();
    }
  }, [hasHydrated, clearCart]);

  return null;
}
