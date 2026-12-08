"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { orderLookupSchema } from "@/lib/validation";
import { formatShortDate, formatTk } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { OrderStatusBadge } from "@/components/ui/Badge";
import type { Order, OrderStatus } from "@/lib/types";

const STEPS: { key: OrderStatus; label: string; hint: string }[] = [
  { key: "new", label: "Order placed", hint: "Received and awaiting owner check" },
  { key: "confirmed", label: "Confirmed", hint: "Stock verified with wholesale seller" },
  { key: "shipped", label: "Shipped", hint: "Dispatched after 8:00 PM market close" },
  { key: "delivered", label: "Delivered", hint: "Parcel handed over to customer" },
];

export function OrderLookupClient() {
  const lookupOrder = useAppDataStore((s) => s.lookupOrder);

  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ orderNumber?: string; phone?: string }>({});
  const [notFound, setNotFound] = useState(false);
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotFound(false);

    const parsed = orderLookupSchema.safeParse({ orderNumber, phone });
    if (!parsed.success) {
      const next: { orderNumber?: string; phone?: string } = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as "orderNumber" | "phone";
        if (k && !next[k]) next[k] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    const match = lookupOrder(parsed.data.orderNumber, parsed.data.phone);
    if (!match) {
      setFoundOrder(null);
      setNotFound(true);
      return;
    }
    setFoundOrder(match);
  };

  const activeStepIdx = foundOrder
    ? STEPS.findIndex((s) => s.key === foundOrder.status)
    : -1;

  return (
    <div className="mx-auto max-w-[720px] px-4 py-6 sm:px-5 lg:py-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Order Lookup" },
        ]}
      />

      <div className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-8">
        <h1 className="text-[28px] text-ink-900 lg:text-[36px]">
          Track your order
        </h1>
        <p className="mt-1.5 text-[15px] text-slate-600">
          Enter your order number and the mobile number used at checkout.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
          <Input
            id="lookup-order-number"
            label="Order number"
            required
            placeholder="e.g., ART-261208-4821"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            error={errors.orderNumber}
          />
          <Input
            id="lookup-phone"
            label="Mobile number"
            required
            type="tel"
            inputMode="tel"
            placeholder="01712345678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={errors.phone}
          />
          <Button type="submit" variant="primary" fullWidth>
            Check order status
          </Button>
        </form>

        <p className="mt-3 text-[12px] text-slate-600">
          Demo lookup sample: Order{" "}
          <button
            type="button"
            onClick={() => {
              setOrderNumber("ART-261208-4821");
              setPhone("01712345678");
            }}
            className="font-semibold text-green-600 hover:underline cursor-pointer"
          >
            ART-261208-4821 / 01712345678
          </button>
        </p>

        {notFound ? (
          <div
            role="alert"
            className="mt-5 rounded-[8px] border border-brick-600 bg-surface p-4 text-[14px] text-brick-600"
          >
            No order matched that order number and phone combination. Please
            check both fields and try again.
          </div>
        ) : null}

        {foundOrder ? (
          <div className="mt-6 border-t border-line-300 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[12px] text-slate-600">Order number</p>
                <p className="font-price text-[20px] text-ink-900">
                  {foundOrder.orderNumber}
                </p>
              </div>
              <OrderStatusBadge status={foundOrder.status} />
            </div>

            {foundOrder.status === "cancelled" ? (
              <div className="mt-4 rounded-[8px] border border-brick-600 bg-porcelain-100 p-4 text-[14px] text-brick-600">
                This order was cancelled. Contact support on WhatsApp if you
                have questions.
              </div>
            ) : (
              <ol className="mt-5 flex flex-col gap-3">
                {STEPS.map((step, idx) => {
                  const done = idx <= activeStepIdx;
                  return (
                    <li
                      key={step.key}
                      className="flex items-start gap-3 rounded-[8px] border border-line-300 bg-porcelain-100/60 p-3"
                    >
                      <span
                        className={[
                          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold",
                          done
                            ? "border-green-600 bg-green-600 text-white"
                            : "border-line-300 bg-surface text-slate-600",
                        ].join(" ")}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </span>
                      <div>
                        <p className="text-[14px] font-semibold text-ink-900">
                          {step.label}
                        </p>
                        <p className="text-[13px] text-slate-600">{step.hint}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="mt-5 border-t border-line-300 pt-4 text-[14px]">
              <p className="mb-2 font-semibold text-ink-900">
                Items ({foundOrder.items.length}) — Updated{" "}
                {formatShortDate(foundOrder.updatedAt)}
              </p>
              <ul className="divide-y divide-line-300">
                {foundOrder.items.map((item, i) => (
                  <li key={`${item.productId}-${i}`} className="flex justify-between py-2">
                    <span className="text-ink-900">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold text-ink-900">
                      {formatTk(item.unitPriceTk * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between border-t border-line-300 pt-2.5 text-[16px]">
                <span className="font-semibold text-ink-900">Total</span>
                <span className="font-price text-[18px] text-ink-900">
                  {formatTk(foundOrder.totalTk)}
                </span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
