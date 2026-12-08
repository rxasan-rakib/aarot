"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { getCartSubtotal, useCartStore } from "@/stores/cartStore";
import { useMounted } from "@/lib/useMounted";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatTk } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/config";

export function CartPageClient() {
  const router = useRouter();
  const { items, updateQuantity, removeItem } = useCartStore();
  const hydrated = useMounted();
  const subtotal = getCartSubtotal(items);
  const minDelivery = SITE_CONFIG.deliveryAreas[0].feeTk;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Cart" },
        ]}
      />

      <h1 className="text-[28px] text-ink-900 lg:text-[40px]">Shopping cart</h1>

      {!hydrated ? (
        <div className="mt-6 h-48 rounded-[12px] border border-line-300 bg-surface animate-skeleton" />
      ) : items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Your cart is empty"
            description="Find products from our wholesale catalog and add them to place an order."
            actionLabel="Browse products"
            actionHref="/category/all"
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-[12px] border border-line-300 bg-surface lg:col-span-8">
            <ul className="divide-y divide-line-300">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId ?? "default"}`}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[8px] border border-line-300 bg-porcelain-100"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-[16px] font-semibold text-ink-900 hover:text-green-600"
                      >
                        {item.name}
                      </Link>
                      {item.variantLabel ? (
                        <p className="mt-0.5 text-[13px] text-slate-600">
                          {item.variantLabel}
                        </p>
                      ) : null}
                      <p className="mt-1 text-[14px] text-slate-600">
                        Unit price:{" "}
                        <strong className="font-semibold text-ink-900">
                          {formatTk(item.unitPriceTk)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <QuantityStepper
                      value={item.quantity}
                      min={item.minOrderQty}
                      onChange={(next) =>
                        updateQuantity(item.productId, item.variantId, next)
                      }
                      label={`Quantity for ${item.name}`}
                    />
                    <span className="font-price min-w-[84px] text-right text-[18px] text-ink-900">
                      {formatTk(item.unitPriceTk * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-[44px] w-[44px] items-center justify-center rounded-[8px] text-slate-600 hover:bg-porcelain-100 hover:text-brick-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="h-fit rounded-[12px] border border-line-300 bg-surface p-5 lg:col-span-4">
            <h2 className="text-[20px] text-ink-900">Order summary</h2>
            <div className="mt-4 flex flex-col gap-2.5 border-t border-line-300 pt-4 text-[15px]">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold text-ink-900">
                  {formatTk(subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Estimated delivery</span>
                <span className="text-ink-900">From {formatTk(minDelivery)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-line-300 pt-3">
                <span className="font-semibold text-ink-900">Estimated total</span>
                <span className="font-price text-[22px] text-ink-900">
                  {formatTk(subtotal + minDelivery)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <Button
                variant="primary"
                fullWidth
                onClick={() => router.push("/checkout")}
              >
                Proceed to Checkout
              </Button>
              <Link
                href="/category/all"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-4 text-[15px] font-semibold text-green-600 hover:bg-porcelain-100"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
