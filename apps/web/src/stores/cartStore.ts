"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/lib/types";

interface CartState {
  items: CartItem[];
  drawerOpen: boolean;
  hydrated: boolean;
  setHydrated: (v: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, variantId: string | undefined, qty: number) => void;
  removeItem: (productId: string, variantId?: string) => void;
  clearCart: () => void;
}

const sameKey = (a: { productId: string; variantId?: string }, b: { productId: string; variantId?: string }) =>
  a.productId === b.productId && (a.variantId ?? "") === (b.variantId ?? "");

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      drawerOpen: false,
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      addItem: (incoming) =>
        set((state) => {
          const existingIdx = state.items.findIndex((i) => sameKey(i, incoming));
          if (existingIdx >= 0) {
            const updated = [...state.items];
            updated[existingIdx] = {
              ...updated[existingIdx],
              quantity: Math.min(99, updated[existingIdx].quantity + incoming.quantity),
              unitPriceTk: incoming.unitPriceTk,
            };
            return { items: updated };
          }
          return {
            items: [
              ...state.items,
              {
                ...incoming,
                quantity: Math.max(incoming.minOrderQty, incoming.quantity),
              },
            ],
          };
        }),
      updateQuantity: (productId, variantId, qty) =>
        set((state) => ({
          items: state.items
            .map((item) => {
              if (!sameKey(item, { productId, variantId })) return item;
              return { ...item, quantity: Math.max(item.minOrderQty, Math.min(99, qty)) };
            })
            .filter((item) => item.quantity > 0),
        })),
      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter((i) => !sameKey(i, { productId, variantId })),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "aarot_cart_v1",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceTk * item.quantity, 0);
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
