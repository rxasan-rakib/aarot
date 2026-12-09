"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INITIAL_CATEGORIES, INITIAL_ORDERS, INITIAL_PRODUCTS } from "@/lib/catalog";
import type {
  Category,
  Order,
  OrderStatus,
  Product,
  RestockAlert,
  StockStatus,
} from "@/lib/types";
import { normalizeBdPhone } from "@/lib/validation";

interface AppDataState {
  categories: Category[];
  products: Product[];
  orders: Order[];
  restockAlerts: RestockAlert[];
  adminAuthenticated: boolean;
  loginAdmin: (email: string, password: string) => boolean;
  logoutAdmin: () => void;
  addOrder: (order: Order) => void;
  lookupOrder: (orderNumber: string, phone: string) => Order | undefined;
  updateOrderStatus: (orderNumber: string, status: OrderStatus) => void;
  upsertProduct: (product: Product) => void;
  upsertCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  toggleProductStock: (productId: string, status: StockStatus) => void;
  toggleProductVisibility: (productId: string) => void;
  addRestockAlert: (productId: string, productName: string, phone: string) => void;
}

/**
 * Frontend state store seeded with realistic catalog & sample orders.
 * Keeps Phase 1 100% interactive across Storefront, Checkout, Order Lookup, and Admin,
 * and maps 1:1 to Phase 2 REST API endpoints when wired to apps/api.
 */
export const useAppDataStore = create<AppDataState>()(
  persist(
    (set, get) => ({
      categories: INITIAL_CATEGORIES,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      restockAlerts: [],
      adminAuthenticated: false,

      loginAdmin: (email, password) => {
        const ok =
          email.trim().toLowerCase() === "admin@aarot.com" &&
          password.trim() === "aarot2026";
        if (ok) set({ adminAuthenticated: true });
        return ok;
      },

      logoutAdmin: () => set({ adminAuthenticated: false }),

      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),

      lookupOrder: (orderNumber, phone) => {
        const cleanCode = orderNumber.trim().toUpperCase();
        const cleanPhone = normalizeBdPhone(phone);
        return get().orders.find(
          (o) =>
            o.orderNumber.toUpperCase() === cleanCode &&
            normalizeBdPhone(o.phone) === cleanPhone
        );
      },

      updateOrderStatus: (orderNumber, status) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.orderNumber === orderNumber
              ? { ...o, status, updatedAt: new Date().toISOString() }
              : o
          ),
        })),

      upsertProduct: (product) =>
        set((state) => {
          const exists = state.products.some((p) => p.id === product.id);
          return {
            products: exists
              ? state.products.map((p) => (p.id === product.id ? product : p))
              : [product, ...state.products],
          };
        }),

      upsertCategory: (category) =>
        set((state) => {
          const exists = state.categories.some((c) => c.id === category.id);
          return {
            categories: exists
              ? state.categories.map((c) => (c.id === category.id ? category : c))
              : [...state.categories, category],
          };
        }),

      deleteCategory: (categoryId) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== categoryId),
        })),

      toggleProductStock: (productId, status) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, stockStatus: status } : p
          ),
        })),

      toggleProductVisibility: (productId) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, isActive: !p.isActive } : p
          ),
        })),

      addRestockAlert: (productId, productName, phone) =>
        set((state) => ({
          restockAlerts: [
            {
              id: `alert-${Date.now()}`,
              productId,
              productName,
              phone: normalizeBdPhone(phone),
              createdAt: new Date().toISOString(),
            },
            ...state.restockAlerts,
          ],
        })),
    }),
    {
      name: "aarot_app_data_v3",
      partialize: (state) => ({
        categories: state.categories,
        products: state.products,
        orders: state.orders,
        restockAlerts: state.restockAlerts,
        adminAuthenticated: state.adminAuthenticated,
      }),
    }
  )
);
