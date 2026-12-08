"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { buildOrderWhatsAppUrl, formatShortDate, formatTk } from "@/lib/format";
import { trackPurchase } from "@/lib/analytics";
import { SITE_CONFIG } from "@/lib/config";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export function OrderConfirmationClient({ code }: { code: string }) {
  const decoded = decodeURIComponent(code);
  const order = useAppDataStore((s) =>
    s.orders.find((o) => o.orderNumber.toUpperCase() === decoded.toUpperCase())
  );

  useEffect(() => {
    if (!order) return;
    trackPurchase({
      orderNumber: order.orderNumber,
      totalTk: order.totalTk,
      itemIds: order.items.map((i) => i.productId),
    });
  }, [order]);

  if (!order) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-8 sm:px-5">
        <EmptyState
          title="Order not found on this device"
          description="Use Order Lookup with your order number and mobile number to check your order status."
          actionLabel="Go to Order Lookup"
          actionHref="/order-lookup"
        />
      </div>
    );
  }

  const whatsAppUrl = buildOrderWhatsAppUrl(order);

  return (
    <div className="mx-auto max-w-[760px] px-4 py-6 sm:px-5 lg:py-10">
      <div className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-1 h-7 w-7 shrink-0 text-green-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-green-600">
              Order received
            </p>
            <h1 className="mt-1 text-[26px] leading-tight text-ink-900 sm:text-[34px]">
              Thank you, {order.customerName}
            </h1>
            <p className="mt-2 text-[15px] text-slate-600">
              Save your order number to check live status anytime.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-line-300 bg-porcelain-100 px-4 py-3">
          <div>
            <p className="text-[12px] text-slate-600">Order number</p>
            <p className="font-price text-[20px] text-ink-900">
              {order.orderNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="mb-1 text-[12px] text-slate-600">
              Placed on {formatShortDate(order.createdAt)}
            </p>
            <OrderStatusBadge status={order.status} />
          </div>
        </div>

        {/* FR-08: Automatic WhatsApp message link to owner (Single Marigold CTA) */}
        <div className="mt-6 rounded-[8px] border border-line-300 bg-surface p-4">
          <h2 className="text-[18px] text-ink-900">Next steps</h2>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[14px] text-slate-600">
            <li>
              Tap the button below to send your order summary directly to the
              owner on WhatsApp for fastest stock confirmation.
            </li>
            <li>
              Our owner confirms stock with the seller and updates your status
              to <strong className="text-ink-900">Confirmed</strong>.
            </li>
            <li>
              After the market closes at{" "}
              <strong className="text-ink-900">{SITE_CONFIG.marketCloseTime}</strong>,
              your parcel is packed and dispatched to your delivery address.
            </li>
          </ol>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-marigold-400 px-5 py-2.5 text-[16px] font-semibold text-ink-900 transition-colors duration-150 hover:brightness-95"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Message Owner on WhatsApp
          </a>
        </div>

        {/* Order Summary */}
        <div className="mt-6 border-t border-line-300 pt-5">
          <h2 className="text-[18px] text-ink-900">Order summary</h2>
          <ul className="mt-3 divide-y divide-line-300 text-[14px]">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="flex justify-between gap-3 py-2.5"
              >
                <div>
                  <p className="font-semibold text-ink-900">
                    {item.name} × {item.quantity}
                  </p>
                  {item.variantLabel ? (
                    <p className="text-[12px] text-slate-600">
                      {item.variantLabel}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 font-semibold text-ink-900">
                  {formatTk(item.unitPriceTk * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-col gap-1.5 border-t border-line-300 pt-3 text-[14px]">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span>{formatTk(order.subtotalTk)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Delivery ({order.areaLabel})</span>
              <span>{formatTk(order.deliveryFeeTk)}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-line-300 pt-2 text-[16px]">
              <span className="font-semibold text-ink-900">Total</span>
              <span className="font-price text-[20px] text-ink-900">
                {formatTk(order.totalTk)}
              </span>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-line-300 pt-4 text-[14px] sm:grid-cols-2">
            <div>
              <dt className="text-slate-600">Phone</dt>
              <dd className="font-semibold text-ink-900">{order.phone}</dd>
            </div>
            <div>
              <dt className="text-slate-600">Payment</dt>
              <dd className="font-semibold text-ink-900 uppercase">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : `${order.paymentMethod} (${order.transactionId})`}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-600">Delivery address</dt>
              <dd className="font-semibold text-ink-900">
                {order.deliveryAddress}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 border-t border-line-300 pt-5 sm:flex-row">
          <Link
            href="/order-lookup"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[8px] border border-green-600 bg-surface px-4 text-[15px] font-semibold text-green-600 hover:bg-porcelain-100"
          >
            Track this order
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[8px] border border-line-300 bg-surface px-4 text-[15px] font-semibold text-ink-900 hover:bg-porcelain-100"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
