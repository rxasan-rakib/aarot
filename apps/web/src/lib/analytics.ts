"use client";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackViewContent(payload: {
  id: string;
  name: string;
  category: string;
  priceTk: number;
}) {
  if (typeof window === "undefined") return;
  window.fbq?.("track", "ViewContent", {
    content_ids: [payload.id],
    content_name: payload.name,
    content_category: payload.category,
    content_type: "product",
    value: payload.priceTk,
    currency: "BDT",
  });
}

export function trackAddToCart(payload: {
  id: string;
  name: string;
  priceTk: number;
  quantity: number;
}) {
  if (typeof window === "undefined") return;
  window.fbq?.("track", "AddToCart", {
    content_ids: [payload.id],
    content_name: payload.name,
    content_type: "product",
    value: payload.priceTk * payload.quantity,
    currency: "BDT",
  });
}

export function trackInitiateCheckout(payload: {
  itemCount: number;
  subtotalTk: number;
}) {
  if (typeof window === "undefined") return;
  window.fbq?.("track", "InitiateCheckout", {
    num_items: payload.itemCount,
    value: payload.subtotalTk,
    currency: "BDT",
  });
}

export function trackPurchase(payload: {
  orderNumber: string;
  totalTk: number;
  itemIds: string[];
}) {
  if (typeof window === "undefined") return;
  const key = `aarot_pixel_purchase_${payload.orderNumber}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  window.fbq?.(
    "track",
    "Purchase",
    {
      content_ids: payload.itemIds,
      content_type: "product",
      value: payload.totalTk,
      currency: "BDT",
    },
    { eventID: payload.orderNumber }
  );
}
