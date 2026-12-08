import React from "react";
import type { OrderStatus, StockStatus } from "@/lib/types";
import { getStockLabel } from "@/lib/format";

/**
 * Brand-strict badges:
 * - No Marigold ever used on badges (Section 7.1)
 * - Brick used strictly for Out of Stock, Sale, and Cancelled/Error
 */
export function StockBadge({
  status,
  className = "",
}: {
  status: StockStatus;
  className?: string;
}) {
  const styles: Record<StockStatus, string> = {
    in_stock: "border-green-600 text-green-600 bg-surface",
    few_left: "border-ink-900 text-ink-900 bg-porcelain-100",
    out_of_stock: "border-brick-600 text-brick-600 bg-surface",
  };

  return (
    <span
      className={[
        "inline-flex items-center rounded-[8px] border px-2 py-0.5 text-[12px] font-semibold leading-tight",
        styles[status],
        className,
      ].join(" ")}
    >
      {getStockLabel(status)}
    </span>
  );
}

export function SaleBadge({ label = "Sale" }: { label?: string }) {
  return (
    <span className="inline-flex items-center rounded-[8px] border border-brick-600 bg-brick-600 px-2 py-0.5 text-[12px] font-semibold leading-tight text-white">
      {label}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, { label: string; style: string }> = {
    new: {
      label: "New",
      style: "border-ink-900 text-ink-900 bg-porcelain-100",
    },
    confirmed: {
      label: "Confirmed",
      style: "border-green-600 text-green-600 bg-surface",
    },
    shipped: {
      label: "Shipped",
      style: "border-green-600 text-white bg-green-600",
    },
    delivered: {
      label: "Delivered",
      style: "border-green-600 text-green-600 bg-porcelain-100",
    },
    cancelled: {
      label: "Cancelled",
      style: "border-brick-600 text-brick-600 bg-surface",
    },
  };

  const item = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-[8px] border px-2.5 py-1 text-[13px] font-semibold leading-none ${item.style}`}
    >
      {item.label}
    </span>
  );
}
