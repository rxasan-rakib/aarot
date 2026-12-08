import { SITE_CONFIG } from "./config";
import type { Order, StockStatus } from "./types";

/**
 * Formats an integer amount in Taka strictly using "Tk" text label (Section 7).
 * Example: 450 -> "Tk 450", 1250 -> "Tk 1,250"
 */
export function formatTk(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `${SITE_CONFIG.currencyLabel} ${safe.toLocaleString("en-US")}`;
}

export function getStockLabel(status: StockStatus): string {
  switch (status) {
    case "in_stock":
      return "In stock";
    case "few_left":
      return "Few left";
    case "out_of_stock":
      return "Out of stock";
  }
}

export function getDeliveryArea(areaId: string) {
  return (
    SITE_CONFIG.deliveryAreas.find((a) => a.id === areaId) ??
    SITE_CONFIG.deliveryAreas[0]
  );
}

/**
 * Builds a pre-filled WhatsApp click-to-chat URL to notify the owner (FR-08).
 */
export function buildOrderWhatsAppUrl(order: Order): string {
  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ""} x${item.quantity} — ${formatTk(item.unitPriceTk * item.quantity)}`
    )
    .join("\n");

  const paymentLine =
    order.paymentMethod === "cod"
      ? "Cash on Delivery"
      : `${order.paymentMethod.toUpperCase()} (TrxID: ${order.transactionId || "N/A"})`;

  const message = [
    `Hello ${SITE_CONFIG.name}, I just placed an order:`,
    `Order #: ${order.orderNumber}`,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Area: ${order.areaLabel}`,
    `Address: ${order.deliveryAddress}`,
    `Payment: ${paymentLine}`,
    ``,
    `Items:`,
    itemsText,
    ``,
    `Total: ${formatTk(order.totalTk)} (incl. ${formatTk(order.deliveryFeeTk)} delivery)`,
    order.orderNote ? `Note: ${order.orderNote}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${SITE_CONFIG.ownerWhatsApp}?text=${encodeURIComponent(message)}`;
}

export function buildRestockWhatsAppUrl(productName: string, slug: string): string {
  const message = `Hello ${SITE_CONFIG.name}, please notify me when "${productName}" (${SITE_CONFIG.url}/product/${slug}) is back in stock.`;
  return `https://wa.me/${SITE_CONFIG.ownerWhatsApp}?text=${encodeURIComponent(message)}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ART-${y}${m}${d}-${rand}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
