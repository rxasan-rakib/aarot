"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { useToastStore } from "@/stores/toastStore";
import { formatShortDate, formatTk } from "@/lib/format";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { OrderStatus } from "@/lib/types";

const STATUS_FILTERS: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "confirmed", label: "Confirmed" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const { adminAuthenticated, orders, restockAlerts, updateOrderStatus } =
    useAppDataStore();
  const showToast = useToastStore((s) => s.showToast);

  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [selectedDate, setSelectedDate] = useState<string>("");

  useEffect(() => {
    if (!adminAuthenticated) router.replace("/admin/login");
  }, [adminAuthenticated, router]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (selectedDate) {
        const orderDate = new Date(o.createdAt).toISOString().slice(0, 10);
        if (orderDate !== selectedDate) return false;
      }
      return true;
    });
  }, [orders, statusFilter, selectedDate]);

  if (!adminAuthenticated) return null;

  const handleExportCsv = () => {
    const header = [
      "Order Number",
      "Date",
      "Status",
      "Customer",
      "Phone",
      "Area",
      "Address",
      "Payment",
      "TrxID",
      "Items",
      "Total Tk",
    ];
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      formatShortDate(o.createdAt),
      o.status,
      o.customerName,
      o.phone,
      o.areaLabel,
      o.deliveryAddress,
      o.paymentMethod.toUpperCase(),
      o.transactionId || "",
      o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
      String(o.totalTk),
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aarot-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredOrders.length} orders to CSV`);
  };

  const handleCopyDispatchList = async () => {
    const dispatchOrders = orders.filter(
      (o) => o.status === "new" || o.status === "confirmed"
    );
    const summary = dispatchOrders
      .map(
        (o, idx) =>
          `${idx + 1}) ${o.orderNumber} [${o.status.toUpperCase()}]\n` +
          `   ${o.customerName} (${o.phone})\n` +
          `   ${o.deliveryAddress}\n` +
          `   Items: ${o.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}\n` +
          `   Collect: ${o.paymentMethod === "cod" ? formatTk(o.totalTk) : `PAID via ${o.paymentMethod.toUpperCase()}`}`
      )
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(
        summary || "No active orders to dispatch."
      );
      showToast("Copied WhatsApp dispatch summary");
    } catch {
      showToast("Copy failed", "error");
    }
  };

  const newCount = orders.filter((o) => o.status === "new").length;
  const confirmedCount = orders.filter((o) => o.status === "confirmed").length;
  const todayRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalTk, 0);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] text-ink-900 sm:text-[32px]">Orders</h1>
          <p className="text-[14px] text-slate-600">
            Update order statuses here — changes reflect immediately on Order
            Lookup.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopyDispatchList}>
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy 8 PM Dispatch List
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Daily CSV Export
          </Button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[12px] border border-line-300 bg-surface p-4">
          <p className="text-[12px] text-slate-600">New orders</p>
          <p className="font-price mt-1 text-[24px] text-ink-900">{newCount}</p>
        </div>
        <div className="rounded-[12px] border border-line-300 bg-surface p-4">
          <p className="text-[12px] text-slate-600">Ready for 8 PM ship</p>
          <p className="font-price mt-1 text-[24px] text-green-600">
            {confirmedCount}
          </p>
        </div>
        <div className="rounded-[12px] border border-line-300 bg-surface p-4">
          <p className="text-[12px] text-slate-600">Active order value</p>
          <p className="font-price mt-1 text-[22px] text-ink-900">
            {formatTk(todayRevenue)}
          </p>
        </div>
        <div className="rounded-[12px] border border-line-300 bg-surface p-4">
          <p className="text-[12px] text-slate-600">Restock requests</p>
          <p className="font-price mt-1 text-[24px] text-ink-900">
            {restockAlerts.length}
          </p>
        </div>
      </div>

      {/* Status Filter Chips & Daily Date Filter */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={[
                  "min-h-[40px] rounded-[8px] border px-3.5 text-[14px] font-semibold transition-colors duration-150 cursor-pointer",
                  active
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-line-300 bg-surface text-ink-900 hover:border-green-600",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="admin-order-date" className="text-[13px] font-semibold text-slate-600">
            Daily list:
          </label>
          <input
            id="admin-order-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="min-h-[40px] rounded-[8px] border border-line-300 bg-surface px-3 text-[14px] text-ink-900"
          />
          <button
            type="button"
            onClick={() => setSelectedDate(new Date().toISOString().slice(0, 10))}
            className="min-h-[40px] rounded-[8px] border border-green-600 bg-surface px-3 text-[13px] font-semibold text-green-600 hover:bg-porcelain-100 cursor-pointer"
          >
            Today
          </button>
          {selectedDate ? (
            <button
              type="button"
              onClick={() => setSelectedDate("")}
              className="min-h-[40px] rounded-[8px] border border-line-300 bg-surface px-3 text-[13px] font-semibold text-slate-600 hover:text-ink-900 cursor-pointer"
            >
              All dates
            </button>
          ) : null}
        </div>
      </div>

      {/* Order Cards */}
      <div className="mt-5 flex flex-col gap-3">
        {filteredOrders.length === 0 ? (
          <div className="rounded-[12px] border border-line-300 bg-surface p-8 text-center text-[15px] text-slate-600">
            No orders in this status.
          </div>
        ) : (
          filteredOrders.map((order) => (
            <article
              key={order.orderNumber}
              className="rounded-[12px] border border-line-300 bg-surface p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-300 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-price text-[18px] text-ink-900">
                      {order.orderNumber}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-0.5 text-[13px] text-slate-600">
                    {formatShortDate(order.createdAt)} • {order.customerName} •{" "}
                    <strong className="text-ink-900">{order.phone}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`status-${order.orderNumber}`}
                    className="sr-only"
                  >
                    Order status for {order.orderNumber}
                  </label>
                  <select
                    id={`status-${order.orderNumber}`}
                    value={order.status}
                    onChange={(e) => {
                      const next = e.target.value as OrderStatus;
                      updateOrderStatus(order.orderNumber, next);
                      showToast(`${order.orderNumber} marked as ${next}`);
                    }}
                    className="min-h-[44px] rounded-[8px] border border-green-600 bg-surface px-3 text-[14px] font-semibold text-green-600"
                  >
                    <option value="new">Status: New</option>
                    <option value="confirmed">Status: Confirmed</option>
                    <option value="shipped">Status: Shipped</option>
                    <option value="delivered">Status: Delivered</option>
                    <option value="cancelled">Status: Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 text-[14px] md:grid-cols-3">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-600">
                    Delivery
                  </p>
                  <p className="mt-1 text-ink-900">{order.deliveryAddress}</p>
                  <p className="text-[13px] text-slate-600">{order.areaLabel}</p>
                  {order.orderNote ? (
                    <p className="mt-1 text-[13px] text-green-600">
                      Note: {order.orderNote}
                    </p>
                  ) : null}
                </div>

                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-600">
                    Items
                  </p>
                  <ul className="mt-1 space-y-1">
                    {order.items.map((item, idx) => (
                      <li key={`${item.productId}-${idx}`} className="text-ink-900">
                        {item.name}
                        {item.variantLabel ? ` (${item.variantLabel})` : ""} ×{" "}
                        <strong>{item.quantity}</strong>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-600">
                    Payment &amp; Total
                  </p>
                  <p className="font-price mt-1 text-[20px] text-ink-900">
                    {formatTk(order.totalTk)}
                  </p>
                  <p className="text-[13px] text-slate-600">
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : `${order.paymentMethod.toUpperCase()} — TrxID: ${order.transactionId}`}
                  </p>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Restock Notify Requests (FR-07) */}
      {restockAlerts.length > 0 ? (
        <section className="mt-8 rounded-[12px] border border-line-300 bg-surface p-5">
          <h2 className="text-[20px] text-ink-900">
            Out-of-stock notify requests ({restockAlerts.length})
          </h2>
          <ul className="mt-3 divide-y divide-line-300 text-[14px]">
            {restockAlerts.map((alert) => (
              <li
                key={alert.id}
                className="flex flex-wrap justify-between gap-2 py-2.5"
              >
                <span className="font-semibold text-ink-900">
                  {alert.productName}
                </span>
                <span className="text-green-600 font-semibold">
                  {alert.phone}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
