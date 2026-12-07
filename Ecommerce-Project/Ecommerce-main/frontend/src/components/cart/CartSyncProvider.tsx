"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/stores/cart.store";

export default function CartSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const clearCart = useCartStore((s) => s.clearCart);
  const syncedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;

    if (status === "unauthenticated") {
      if (syncedUserIdRef.current !== null) {
        syncedUserIdRef.current = null;
        clearCart();
      }
      return;
    }

    const userId = session?.user?.id;
    if (status === "authenticated" && userId && syncedUserIdRef.current !== userId) {
      syncedUserIdRef.current = userId;
      const localItems = useCartStore.getState().items;

      fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "merge",
          items: localItems.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            setItems(data.items);
          }
        })
        .catch(() => {});
    }
  }, [status, session?.user?.id, hasHydrated, setItems, clearCart]);

  return <>{children}</>;
}
