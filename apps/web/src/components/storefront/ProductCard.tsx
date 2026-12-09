"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { formatTk } from "@/lib/format";
import { SaleBadge, StockBadge } from "@/components/ui/Badge";
import { useCartStore } from "@/stores/cartStore";
import { useToastStore } from "@/stores/toastStore";
import { trackAddToCart } from "@/lib/analytics";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  compact?: boolean;
}

export const ProductCard = React.memo(function ProductCard({
  product,
  priority = false,
  compact = false,
}: ProductCardProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const showToast = useToastStore((s) => s.showToast);

  const isOutOfStock = product.stockStatus === "out_of_stock";
  const isOnSale =
    typeof product.compareAtPriceTk === "number" &&
    product.compareAtPriceTk > product.priceTk;

  const defaultVariant = product.variants?.[0];
  const minQty = product.minOrderQty ?? 1;
  const primaryImage =
    product.images[0]?.url || "/images/products/ceramic-mug-set.jpg";

  const pushToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primaryImage,
      variantId: defaultVariant?.id,
      variantLabel: defaultVariant?.label,
      unitPriceTk: defaultVariant?.priceOverrideTk ?? product.priceTk,
      quantity: minQty,
      minOrderQty: minQty,
    });
    trackAddToCart({
      id: product.id,
      name: product.name,
      priceTk: defaultVariant?.priceOverrideTk ?? product.priceTk,
      quantity: minQty,
    });
  };

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    pushToCart();
    showToast(`Added ${product.name} to cart`);
    openDrawer();
  };

  const handleBuyNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    pushToCart();
    router.push("/checkout");
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-[12px] border border-line-300 bg-surface transition-colors duration-150 hover:border-green-600">
      {/* Product Photo on Porcelain Placeholder (1:1 consistent crop) */}
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden border-b border-line-300 bg-porcelain-100"
      >
        <Image
          src={primaryImage}
          alt={product.images[0]?.alt || product.name}
          fill
          priority={priority}
          unoptimized={primaryImage.startsWith("data:")}
          sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 22vw"
          className="object-cover"
        />
        {isOnSale ? (
          <div className="absolute left-2 top-2">
            <SaleBadge />
          </div>
        ) : null}
      </Link>

      {/* Card Content */}
      <div
        className={
          compact
            ? "flex flex-1 flex-col justify-between gap-2.5 p-3"
            : "flex flex-1 flex-col justify-between gap-3 p-3 sm:p-3.5"
        }
      >
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-2 font-sans text-[14px] font-semibold leading-snug text-ink-900 hover:text-green-600 sm:text-[15px]"
          >
            {product.name}
          </Link>

          <div className="mt-1.5 flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="font-price text-[15px] leading-tight text-ink-900 sm:text-[17px]">
                {formatTk(product.priceTk)}
              </span>
              {isOnSale && product.compareAtPriceTk ? (
                <span className="text-[11px] text-slate-600 line-through sm:text-[12px]">
                  {formatTk(product.compareAtPriceTk)}
                </span>
              ) : null}
            </div>
            <StockBadge
              status={product.stockStatus}
              className="shrink-0 whitespace-nowrap text-[11px]"
            />
          </div>

          {minQty > 1 ? (
            <p className="mt-1 text-[11px] font-semibold text-slate-600">
              Min order: {minQty}
            </p>
          ) : null}
        </div>

        {/* Dual Action Row — 44px minimum touch target height (Section 7 & 8) */}
        {isOutOfStock ? (
          <Link
            href={`/product/${product.slug}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3 text-[13px] font-semibold text-slate-600 hover:border-green-600 hover:text-green-600"
          >
            Notify when back
          </Link>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleAddToCart}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-green-600 px-2 text-[12px] font-semibold text-white transition-colors duration-150 hover:brightness-95 cursor-pointer sm:text-[13px]"
            >
              Add to cart
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleBuyNow}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-2 text-[12px] font-semibold text-green-600 transition-colors duration-150 hover:bg-porcelain-100 cursor-pointer sm:text-[13px]"
            >
              Buy Now
            </button>
          </div>
        )}
      </div>
    </article>
  );
});
