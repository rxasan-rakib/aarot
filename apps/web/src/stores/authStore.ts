"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SITE_CONFIG } from "@/lib/config";
import { normalizeBdPhone } from "@/lib/validation";

export interface CustomerAccount {
  id: string;
  name: string;
  phone: string;
  email?: string;
  password: string;
  defaultAreaId: string;
  defaultAddress?: string;
  createdAt: string;
}

interface AuthState {
  users: CustomerAccount[];
  currentUserId: string | null;
  hydrated: boolean;
  setHydrated: (v: boolean) => void;
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  signUp: (input: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    defaultAreaId?: string;
    defaultAddress?: string;
  }) => { ok: boolean; error?: string };
  updateProfile: (updates: {
    name: string;
    email?: string;
    defaultAreaId: string;
    defaultAddress?: string;
  }) => void;
  logout: () => void;
}

const DEMO_CUSTOMER: CustomerAccount = {
  id: "cust-demo-1",
  name: "Tanvir Ahmed",
  phone: "01712345678",
  email: "tanvir@example.com",
  password: "demo1234",
  defaultAreaId: SITE_CONFIG.deliveryAreas[0].id,
  defaultAddress: "House 14, Road 7, Dhanmondi, Dhaka",
  createdAt: "2026-12-01T10:00:00Z",
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [DEMO_CUSTOMER],
      currentUserId: null,
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),

      login: (identifier, password) => {
        const trimmed = identifier.trim();
        const normalizedPhone = normalizeBdPhone(trimmed);
        const lowerEmail = trimmed.toLowerCase();

        const user = get().users.find(
          (u) =>
            normalizeBdPhone(u.phone) === normalizedPhone ||
            (u.email && u.email.toLowerCase() === lowerEmail)
        );

        if (!user || user.password !== password) {
          return {
            ok: false,
            error: "Invalid mobile number / email or password.",
          };
        }

        set({ currentUserId: user.id });
        return { ok: true };
      },

      signUp: (input) => {
        const cleanPhone = normalizeBdPhone(input.phone);
        const cleanEmail = input.email?.trim().toLowerCase() || undefined;

        const existingPhone = get().users.some(
          (u) => normalizeBdPhone(u.phone) === cleanPhone
        );
        if (existingPhone) {
          return {
            ok: false,
            error: "An account with this mobile number already exists. Please sign in.",
          };
        }

        if (cleanEmail) {
          const existingEmail = get().users.some(
            (u) => u.email?.toLowerCase() === cleanEmail
          );
          if (existingEmail) {
            return {
              ok: false,
              error: "An account with this email already exists. Please sign in.",
            };
          }
        }

        const newUser: CustomerAccount = {
          id: `cust-${Date.now()}`,
          name: input.name.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          password: input.password,
          defaultAreaId:
            input.defaultAreaId || SITE_CONFIG.deliveryAreas[0].id,
          defaultAddress: input.defaultAddress?.trim() || undefined,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          users: [newUser, ...state.users],
          currentUserId: newUser.id,
        }));
        return { ok: true };
      },

      updateProfile: (updates) =>
        set((state) => ({
          users: state.users.map((u) =>
            u.id === state.currentUserId
              ? {
                  ...u,
                  name: updates.name.trim(),
                  email: updates.email?.trim().toLowerCase() || undefined,
                  defaultAreaId: updates.defaultAreaId,
                  defaultAddress: updates.defaultAddress?.trim() || undefined,
                }
              : u
          ),
        })),

      logout: () => set({ currentUserId: null }),
    }),
    {
      name: "aarot_customer_auth_v1",
      partialize: (state) => ({
        users: state.users,
        currentUserId: state.currentUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);

export function useCurrentUser(): CustomerAccount | null {
  const users = useAuthStore((s) => s.users);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  if (!currentUserId) return null;
  return users.find((u) => u.id === currentUserId) ?? null;
}
