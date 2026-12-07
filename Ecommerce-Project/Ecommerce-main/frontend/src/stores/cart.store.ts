"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ICartItemDTO } from "@/types";

interface CartState {
  items: ICartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  setItems: (items: ICartItemDTO[]) => void;
  addItem: (item: ICartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (state) => set({ hasHydrated: state }),
      setItems: (items) => set({ items }),
      addItem: (newItem) =>
        set((state) => {
          const maxStock = Math.max(1, newItem.stock);
          const existingIndex = state.items.findIndex(
            (i) => i.productId === newItem.productId && i.variant === newItem.variant
          );
          if (existingIndex > -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            updated[existingIndex] = {
              ...current,
              stock: newItem.stock,
              price: newItem.price,
              quantity: Math.min(maxStock, current.quantity + newItem.quantity),
            };
            return { items: updated };
          }
          return {
            items: [
              ...state.items,
              {
                ...newItem,
                quantity: Math.max(1, Math.min(maxStock, newItem.quantity)),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.min(Math.max(1, i.stock), i.quantity + 1) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "thread-form-cart-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
