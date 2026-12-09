"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Copy, Share2, ShieldCheck, Truck } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { useCartStore } from "@/stores/cartStore";
import { useToastStore } from "@/stores/toastStore";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SaleBadge, StockBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGallery } from "./ProductGallery";
import { ProductCard } from "./ProductCard";
import { buildRestockWhatsAppUrl, formatTk } from "@/lib/format";
import { restockNotifySchema } from "@/lib/validation";
import { trackAddToCart, trackViewContent } from "@/lib/analytics";
import { SITE_CONFIG } from "@/lib/config";

export function ProductDetailClient({ slug }: { slug: string }) {
  const products = useAppDataStore((s) => s.products);
  const addRestockAlert = useAppDataStore((s) => s.addRestockAlert);
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const showToast = useToastStore((s) => s.showToast);

  const product = products.find((p) => p.slug === slug && p.isActive);

  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    () => product?.variants?.[0]?.id
  );
  const [quantity, setQuantity] = useState<number>(
    () => product?.minOrderQty ?? 1
  );
  const [notifyPhone, setNotifyPhone] = useState("");
  const [notifyError, setNotifyError] = useState("");
  const [notifySaved, setNotifySaved] = useState(false);

  useEffect(() => {
    if (!product) return;
    trackViewContent({
      id: product.id,
      name: product.name,
      category: product.categoryName,
      priceTk: product.priceTk,
    });
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-5 lg:px-6">
        <EmptyState
          title="Product not found"
          description="This item may have been removed or is no longer available."
          actionLabel="Browse all products"
          actionHref="/category/all"
        />
      </div>
    );
  }

  const selectedVariant = product.variants?.find(
    (v) => v.id === selectedVariantId
  );
  const activePriceTk = selectedVariant?.priceOverrideTk ?? product.priceTk;
  const activeStock = selectedVariant?.stockStatus ?? product.stockStatus;
  const isOutOfStock = activeStock === "out_of_stock";
  const isOnSale =
    typeof product.compareAtPriceTk === "number" &&
    product.compareAtPriceTk > activePriceTk;
  const minQty = product.minOrderQty ?? 1;

  const sameCategoryRelated = products.filter(
    (p) =>
      p.isActive &&
      p.id !== product.id &&
      p.categorySlug === product.categorySlug
  );

  const otherRelated = products.filter(
    (p) =>
      p.isActive &&
      p.id !== product.id &&
      p.categorySlug !== product.categorySlug
  );

  const fallbackRelated = [...sameCategoryRelated, ...otherRelated].slice(0, 5);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.url || "/images/products/ceramic-mug-set.jpg",
      variantId: selectedVariant?.id,
      variantLabel: selectedVariant?.label,
      unitPriceTk: activePriceTk,
      quantity,
      minOrderQty: minQty,
    });
    trackAddToCart({
      id: product.id,
      name: product.name,
      priceTk: activePriceTk,
      quantity,
    });
    showToast(`Added ${quantity} × ${product.name} to cart`);
    openDrawer();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Product link copied");
    } catch {
      showToast("Could not copy link", "error");
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `${product.name} — ${formatTk(activePriceTk)} on ${SITE_CONFIG.name}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled native share
        return;
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = restockNotifySchema.safeParse({ phone: notifyPhone });
    if (!parsed.success) {
      setNotifyError(parsed.error.issues[0]?.message || "Enter a valid mobile number.");
      return;
    }
    setNotifyError("");
    addRestockAlert(product.id, product.name, parsed.data.phone);
    setNotifySaved(true);
    showToast("We will notify you when stock returns");
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: product.categoryName, href: `/category/${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} />
        </div>

        {/* Right: Buying Info & Details */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StockBadge status={activeStock} />
              {isOnSale ? <SaleBadge /> : null}
              <span className="text-[13px] text-slate-600">
                Seller: <strong className="font-semibold text-ink-900">{product.seller}</strong>
              </span>
            </div>

            <h1 className="mt-3 text-[26px] leading-[1.2] text-ink-900 sm:text-[32px]">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="font-price text-[24px] text-ink-900 sm:text-[28px]">
                {formatTk(activePriceTk)}
              </span>
              {isOnSale && product.compareAtPriceTk ? (
                <span className="text-[16px] text-slate-600 line-through">
                  {formatTk(product.compareAtPriceTk)}
                </span>
              ) : null}
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              {product.shortDescription}
            </p>

            {/* Variant Picker */}
            {product.variants && product.variants.length > 0 ? (
              <div className="mt-5 border-t border-line-300 pt-4">
                <p className="mb-2 text-[14px] font-semibold text-ink-900">
                  Select {product.variants[0].type === "color" ? "color" : "size / pack"}:
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant?.id;
                    const oos = variant.stockStatus === "out_of_stock";
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-pressed={isSelected}
                        className={[
                          "min-h-[44px] rounded-[8px] border px-3.5 py-2 text-[14px] font-semibold transition-colors duration-150 cursor-pointer",
                          isSelected
                            ? "border-green-600 bg-green-600 text-white"
                            : oos
                              ? "border-line-300 bg-porcelain-100 text-slate-600 line-through"
                              : "border-line-300 bg-surface text-ink-900 hover:border-green-600",
                        ].join(" ")}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* MOQ & Bulk Note (FR-12) */}
            {(minQty > 1 || product.bulkPriceNote) ? (
              <div className="mt-4 rounded-[8px] border border-line-300 bg-porcelain-100 px-3.5 py-2.5 text-[13px] text-ink-900">
                {minQty > 1 ? (
                  <p className="font-semibold">
                    Minimum order quantity: {minQty} units
                  </p>
                ) : null}
                {product.bulkPriceNote ? (
                  <p className="text-slate-600">{product.bulkPriceNote}</p>
                ) : null}
              </div>
            ) : null}

            {/* Buy Action OR Out-of-Stock Notify (FR-07) */}
            <div className="mt-5 border-t border-line-300 pt-5">
              {isOutOfStock ? (
                <div className="rounded-[8px] border border-brick-600/40 bg-porcelain-100 p-4">
                  <p className="flex items-center gap-2 text-[15px] font-semibold text-brick-600">
                    <Bell className="h-4 w-4" aria-hidden="true" />
                    Currently out of stock
                  </p>
                  <p className="mt-1 text-[14px] text-slate-600">
                    Leave your mobile number and we will message you as soon as
                    fresh stock arrives.
                  </p>
                  {notifySaved ? (
                    <p className="mt-3 text-[14px] font-semibold text-green-600">
                      Saved! We will contact you once back in stock.
                    </p>
                  ) : (
                    <form
                      onSubmit={handleNotifySubmit}
                      className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end"
                    >
                      <div className="flex-1">
                        <Input
                          id="notify-phone"
                          label="Mobile number"
                          type="tel"
                          inputMode="tel"
                          placeholder="017XXXXXXXX"
                          value={notifyPhone}
                          onChange={(e) => setNotifyPhone(e.target.value)}
                          error={notifyError}
                        />
                      </div>
                      <Button type="submit" variant="secondary">
                        Notify me
                      </Button>
                    </form>
                  )}
                  <a
                    href={buildRestockWhatsAppUrl(product.name, product.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-[13px] font-semibold text-green-600 hover:underline"
                  >
                    Or ask about restock on WhatsApp
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="shrink-0">
                    <QuantityStepper
                      value={quantity}
                      min={minQty}
                      onChange={setQuantity}
                      label="Product quantity"
                    />
                  </div>
                  {/* Single Marigold primary CTA */}
                  <Button
                    variant="primary"
                    onClick={handleAddToCart}
                    className="min-w-0 flex-1 px-3 text-[14px] sm:px-5 sm:text-[16px]"
                  >
                    <span className="truncate">
                      Add to Cart — {formatTk(activePriceTk * quantity)}
                    </span>
                  </Button>
                </div>
              )}

              {/* Secondary Share Actions (FR-13) */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] px-2 text-[14px] font-semibold text-green-600 hover:underline cursor-pointer"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy link
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] px-2 text-[14px] font-semibold text-green-600 hover:underline cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share
                  </button>
                </div>
                <Link
                  href="/help#returns"
                  className="inline-flex min-h-[44px] items-center text-[13px] text-slate-600 hover:text-green-600 hover:underline"
                >
                  Returns &amp; breakage policy
                </Link>
              </div>
            </div>
          </div>

          {/* Delivery & Appliance Warranty Notes */}
          <div className="rounded-[12px] border border-line-300 bg-surface p-5">
            <div className="flex flex-col gap-3 text-[14px]">
              <div className="flex items-start gap-2.5">
                <Truck
                  className="mt-0.5 h-4 w-4 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-ink-900">
                    Delivery &amp; Packing
                  </p>
                  <p className="text-slate-600">
                    Inside Dhaka from {formatTk(SITE_CONFIG.deliveryAreas[0].feeTk)},
                    nationwide courier available. Dispatched daily after{" "}
                    {SITE_CONFIG.marketCloseTime} market close. Breakage during
                    transit is replaced if reported within 24 hours with a photo.
                  </p>
                </div>
              </div>

              {product.warrantyNote ? (
                <div className="flex items-start gap-2.5 border-t border-line-300 pt-3">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-green-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-ink-900">
                      Appliance Warranty
                    </p>
                    <p className="text-slate-600">{product.warrantyNote}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Specs Table */}
          {product.specs.length > 0 ? (
            <div className="rounded-[12px] border border-line-300 bg-surface p-5">
              <h2 className="text-[20px] text-ink-900">Specifications</h2>
              <dl className="mt-3 divide-y divide-line-300 border-t border-line-300 text-[14px]">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-3 gap-3 py-2.5"
                  >
                    <dt className="text-slate-600">{spec.label}</dt>
                    <dd className="col-span-2 font-semibold text-ink-900">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      {/* Related Products */}
      {fallbackRelated.length > 0 ? (
        <section className="mt-10 border-t border-line-300 pt-8">
          <h2 className="mb-4 text-[22px] text-ink-900 lg:text-[28px]">
            Related products
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {fallbackRelated.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
