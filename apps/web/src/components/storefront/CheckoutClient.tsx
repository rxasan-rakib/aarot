"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { getCartCount, getCartSubtotal, useCartStore } from "@/stores/cartStore";
import { useCheckoutDraftStore } from "@/stores/checkoutDraftStore";
import { useAppDataStore } from "@/stores/appDataStore";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import { SITE_CONFIG } from "@/lib/config";
import { checkoutSchema } from "@/lib/validation";
import { formatTk, generateOrderNumber, getDeliveryArea } from "@/lib/format";
import { trackInitiateCheckout } from "@/lib/analytics";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Order, PaymentMethod } from "@/lib/types";

type FieldErrors = Partial<
  Record<
    | "customerName"
    | "phone"
    | "areaId"
    | "deliveryAddress"
    | "paymentMethod"
    | "transactionId"
    | "senderPhone"
    | "orderNote",
    string
  >
>;

export function CheckoutClient() {
  const router = useRouter();
  const { items, hydrated, clearCart } = useCartStore();
  const draft = useCheckoutDraftStore();
  const addOrder = useAppDataStore((s) => s.addOrder);
  const authHydrated = useAuthStore((s) => s.hydrated);
  const currentUser = useCurrentUser();
  const showToast = useToastStore((s) => s.showToast);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = getCartSubtotal(items);
  const deliveryArea = getDeliveryArea(draft.areaId);
  const total = subtotal + deliveryArea.feeTk;

  useEffect(() => {
    if (!authHydrated || !currentUser) return;
    if (!draft.customerName && currentUser.name) {
      draft.updateField("customerName", currentUser.name);
    }
    if (!draft.phone && currentUser.phone) {
      draft.updateField("phone", currentUser.phone);
    }
    if (!draft.deliveryAddress && currentUser.defaultAddress) {
      draft.updateField("deliveryAddress", currentUser.defaultAddress);
    }
    if (currentUser.defaultAreaId) {
      draft.updateField("areaId", currentUser.defaultAreaId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authHydrated, currentUser?.id]);

  useEffect(() => {
    if (hydrated && items.length > 0) {
      trackInitiateCheckout({
        itemCount: getCartCount(items),
        subtotalTk: subtotal,
      });
    }
  }, [hydrated, items, subtotal]);

  const handleCopyPaymentNumber = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num.replace(/-/g, ""));
      showToast(`Copied ${num}`);
    } catch {
      showToast("Copy failed — select number manually", "error");
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError("");

    const parsed = checkoutSchema.safeParse({
      customerName: draft.customerName,
      phone: draft.phone,
      areaId: draft.areaId,
      deliveryAddress: draft.deliveryAddress,
      paymentMethod: draft.paymentMethod,
      transactionId: draft.transactionId,
      senderPhone: draft.senderPhone,
      orderNote: draft.orderNote,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      showToast("Please fix the highlighted checkout fields", "error");
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const now = new Date().toISOString();
      const orderNumber = generateOrderNumber();
      const data = parsed.data;
      const area = getDeliveryArea(data.areaId);

      const newOrder: Order = {
        orderNumber,
        customerName: data.customerName,
        phone: data.phone,
        areaId: area.id,
        areaLabel: area.label,
        deliveryAddress: data.deliveryAddress,
        paymentMethod: data.paymentMethod,
        transactionId:
          data.paymentMethod === "cod" ? undefined : data.transactionId,
        senderPhone:
          data.paymentMethod === "cod" ? undefined : data.senderPhone || undefined,
        orderNote: data.orderNote || undefined,
        items: items.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          name: i.name,
          variantLabel: i.variantLabel,
          unitPriceTk: i.unitPriceTk,
          quantity: i.quantity,
        })),
        subtotalTk: subtotal,
        deliveryFeeTk: area.feeTk,
        totalTk: subtotal + area.feeTk,
        status: "new",
        createdAt: now,
        updatedAt: now,
      };

      addOrder(newOrder);
      clearCart();
      draft.resetDraft();
      router.push(`/order-confirmation/${encodeURIComponent(orderNumber)}`);
    } catch {
      setIsSubmitting(false);
      setSubmitError(
        "Order could not be submitted right now. Your details and cart are saved — please try again."
      );
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-5 lg:px-6">
        <div className="h-64 rounded-[12px] border border-line-300 bg-surface animate-skeleton" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-5 lg:px-6">
        <EmptyState
          title="No items in your cart"
          description="Add products before going to checkout."
          actionLabel="Browse catalog"
          actionHref="/category/all"
        />
      </div>
    );
  }

  const paymentOptions: { id: PaymentMethod; title: string; subtitle: string }[] = [
    {
      id: "cod",
      title: "Cash on Delivery",
      subtitle: "Pay in cash when the parcel reaches your doorstep.",
    },
    {
      id: "bkash",
      title: "bKash",
      subtitle: "Send payment now and enter your Transaction ID.",
    },
    {
      id: "nagad",
      title: "Nagad",
      subtitle: "Send payment now and enter your Transaction ID.",
    },
  ];

  const activeMobilePay =
    draft.paymentMethod === "bkash"
      ? SITE_CONFIG.payments.bkash
      : draft.paymentMethod === "nagad"
        ? SITE_CONFIG.payments.nagad
        : null;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />

      <div className="mb-6">
        <h1 className="text-[28px] text-ink-900 lg:text-[40px]">Checkout</h1>
        <p className="mt-1 text-[15px] text-slate-600">
          Single-page guest checkout — no account required. Your details are
          saved automatically if your connection drops.
        </p>
      </div>

      {submitError ? (
        <div
          role="alert"
          className="mb-6 rounded-[8px] border border-brick-600 bg-surface p-4 text-[14px] font-semibold text-brick-600"
        >
          {submitError}
        </div>
      ) : null}

      <form
        onSubmit={handlePlaceOrder}
        noValidate
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Customer & Payment Details */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Contact & Delivery */}
          <section className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6">
            <h2 className="text-[20px] text-ink-900">1. Delivery details</h2>
            <div className="mt-4 flex flex-col gap-4">
              <Input
                id="checkout-name"
                label="Full name"
                required
                autoComplete="name"
                placeholder="e.g., Tanvir Ahmed"
                value={draft.customerName}
                onChange={(e) => draft.updateField("customerName", e.target.value)}
                error={errors.customerName}
              />

              <Input
                id="checkout-phone"
                label="Bangladesh mobile number"
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="017XXXXXXXX"
                helperText="11 digits starting with 01. Used to confirm stock and track your order."
                value={draft.phone}
                onChange={(e) => draft.updateField("phone", e.target.value)}
                error={errors.phone}
              />

              <Select
                id="checkout-area"
                label="Delivery area"
                required
                value={draft.areaId}
                onChange={(e) => draft.updateField("areaId", e.target.value)}
                error={errors.areaId}
              >
                {SITE_CONFIG.deliveryAreas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.label} — {formatTk(area.feeTk)} ({area.eta})
                  </option>
                ))}
              </Select>

              <Textarea
                id="checkout-address"
                label="Full delivery address"
                required
                autoComplete="street-address"
                placeholder="House, road, flat, area, and nearby landmark"
                value={draft.deliveryAddress}
                onChange={(e) =>
                  draft.updateField("deliveryAddress", e.target.value)
                }
                error={errors.deliveryAddress}
              />

              <Textarea
                id="checkout-note"
                label="Order note (optional)"
                placeholder="Bulk pricing note, preferred delivery time, or special packing request"
                value={draft.orderNote}
                onChange={(e) => draft.updateField("orderNote", e.target.value)}
                error={errors.orderNote}
              />
            </div>
          </section>

          {/* Payment Method (FR-06) */}
          <section className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6">
            <h2 className="text-[20px] text-ink-900">2. Payment method</h2>

            <fieldset className="mt-4 flex flex-col gap-3">
              <legend className="sr-only">Choose a payment method</legend>
              {paymentOptions.map((option) => {
                const selected = draft.paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={[
                      "flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[8px] border p-3.5 transition-colors duration-150",
                      selected
                        ? "border-green-600 bg-porcelain-100"
                        : "border-line-300 bg-surface hover:border-green-600",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.id}
                      checked={selected}
                      onChange={() => draft.updateField("paymentMethod", option.id)}
                      className="mt-1 h-4 w-4 accent-green-600"
                    />
                    <div>
                      <span className="block text-[15px] font-semibold text-ink-900">
                        {option.title}
                      </span>
                      <span className="block text-[13px] text-slate-600">
                        {option.subtitle}
                      </span>
                    </div>
                  </label>
                );
              })}
            </fieldset>

            {activeMobilePay ? (
              <div className="mt-4 rounded-[8px] border border-line-300 bg-porcelain-100 p-4">
                <p className="text-[14px] font-semibold text-ink-900">
                  Send {formatTk(total)} via {activeMobilePay.label}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-line-300 bg-surface px-3 py-2">
                  <div>
                    <p className="text-[12px] text-slate-600">
                      {activeMobilePay.accountType}
                    </p>
                    <p className="font-price text-[18px] text-ink-900">
                      {activeMobilePay.number}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopyPaymentNumber(activeMobilePay.number)}
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy number
                  </Button>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  <Input
                    id="checkout-trxid"
                    label={`${activeMobilePay.label} Transaction ID (TrxID)`}
                    required
                    placeholder="e.g., BKA9X72M4Q"
                    value={draft.transactionId}
                    onChange={(e) =>
                      draft.updateField("transactionId", e.target.value)
                    }
                    error={errors.transactionId}
                  />
                  <Input
                    id="checkout-sender-phone"
                    label="Sender mobile number (optional)"
                    type="tel"
                    inputMode="tel"
                    placeholder="If paid from a different number"
                    value={draft.senderPhone}
                    onChange={(e) =>
                      draft.updateField("senderPhone", e.target.value)
                    }
                    error={errors.senderPhone}
                  />
                </div>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right: Order Summary & Single Marigold Place Order CTA */}
        <aside className="h-fit rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] text-ink-900">Order summary</h2>
            <Link
              href="/cart"
              className="text-[14px] font-semibold text-green-600 hover:underline"
            >
              Edit cart
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-line-300 border-t border-line-300">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.variantId ?? "default"}`}
                className="flex items-start justify-between gap-3 py-3 text-[14px]"
              >
                <div className="min-w-0">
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

          <div className="mt-2 flex flex-col gap-2 border-t border-line-300 pt-4 text-[15px]">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold text-ink-900">
                {formatTk(subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">
                Delivery ({deliveryArea.label.split(" (")[0]})
              </span>
              <span className="font-semibold text-ink-900">
                {formatTk(deliveryArea.feeTk)}
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-line-300 pt-3">
              <span className="text-[16px] font-semibold text-ink-900">
                Total payable
              </span>
              <span className="font-price text-[24px] text-ink-900">
                {formatTk(total)}
              </span>
            </div>
          </div>

          <div className="mt-5">
            {/* Single Marigold primary CTA */}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isSubmitting}
            >
              Place Order — {formatTk(total)}
            </Button>
            <p className="mt-2.5 text-center text-[12px] text-slate-600">
              By placing this order, you agree to our{" "}
              <Link href="/help#returns" className="text-green-600 hover:underline">
                returns &amp; breakage policy
              </Link>
              .
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
