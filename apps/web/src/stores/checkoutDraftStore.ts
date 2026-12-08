"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PaymentMethod } from "@/lib/types";
import { SITE_CONFIG } from "@/lib/config";

interface CheckoutDraftState {
  customerName: string;
  phone: string;
  areaId: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  transactionId: string;
  senderPhone: string;
  orderNote: string;
  updateField: <K extends keyof Omit<CheckoutDraftState, "updateField" | "resetDraft">>(
    key: K,
    value: CheckoutDraftState[K]
  ) => void;
  resetDraft: () => void;
}

const initialDraft = {
  customerName: "",
  phone: "",
  areaId: SITE_CONFIG.deliveryAreas[0].id as string,
  deliveryAddress: "",
  paymentMethod: "cod" as PaymentMethod,
  transactionId: "",
  senderPhone: "",
  orderNote: "",
};

/**
 * Persists checkout form data across flaky 4G connection drops (Section 9 Reliability).
 */
export const useCheckoutDraftStore = create<CheckoutDraftState>()(
  persist(
    (set) => ({
      ...initialDraft,
      updateField: (key, value) => set({ [key]: value }),
      resetDraft: () => set(initialDraft),
    }),
    {
      name: "aarot_checkout_draft_v1",
    }
  )
);
