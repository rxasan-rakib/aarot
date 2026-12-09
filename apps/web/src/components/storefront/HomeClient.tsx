"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, ShieldCheck, Truck, Wallet } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { ProductCard } from "./ProductCard";
import { HeroSlider } from "./HeroSlider";
import { FeaturedProductsCarousel } from "./FeaturedProductsCarousel";
import { formatTk } from "@/lib/format";
import { SITE_CONFIG } from "@/lib/config";

export function HomeClient() {
  const products = useAppDataStore((s) => s.products);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  // Featured pool (10 products so 5-visible carousel smoothly shifts 1 item at a time)
  const featuredProducts = useMemo(() => {
    const flagged = activeProducts.filter((p) => p.isFeatured);
    const extra = activeProducts.filter((p) => !p.isFeatured);
    return [...flagged, ...extra].slice(0, 10);
  }, [activeProducts]);

  // Latest Products: static 15 cards (no scroll / no carousel)
  const latestProducts = useMemo(
    () =>
      [...activeProducts]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 15),
    [activeProducts]
  );

  // Storage & Kitchen Essentials row (1 tall poster + 4 product cards)
  const showcaseRowProducts = useMemo(() => {
    const picks = activeProducts.filter((p) =>
      ["storage", "flasks", "kitchen-tools", "cookware"].includes(p.categorySlug)
    );
    return (picks.length >= 4 ? picks : activeProducts).slice(0, 4);
  }, [activeProducts]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-5 sm:px-5 lg:px-6 lg:py-6">
      {/* SECTION 1: Pure Full-Bleed Image Banner Slider (8 cols) + Matching Side Image Banner (4 cols) */}
      <section aria-label="Featured wholesale banners">
        <h1 className="sr-only">
          {SITE_CONFIG.name} — Wholesale Crockery, Kitchen Tools, Mugs and
          Appliances
        </h1>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <HeroSlider />

          <Link
            href="/category/water-heaters"
            className="hidden overflow-hidden rounded-[12px] border border-line-300 bg-green-600 lg:relative lg:col-span-4 lg:block lg:h-[410px]"
          >
            <Image
              src="/images/banners/hero-side-banner.jpg"
              alt="Aarot Appliances Corner — Water Heaters and Electric Kettles from Tk 980"
              fill
              priority
              sizes="33vw"
              className="object-cover"
            />
          </Link>
        </div>
      </section>

      {/* SECTION 2: 4-Column Category Promo Strip (Horizontal Card Style — 2 per row on Mobile, 4 on Desktop) */}
      <section aria-label="Popular categories" className="mt-4 sm:mt-5">
        <div className="grid grid-cols-2 gap-2 sm:gap-3.5 lg:grid-cols-4">
          {[
            {
              title: "Mugs & Drinkware",
              startsAt: 450,
              href: "/category/mugs",
              img: "/images/products/ceramic-mug-set.jpg",
              alt: "Stoneware ceramic coffee mug set",
            },
            {
              title: "Cookware & Pans",
              startsAt: 1250,
              href: "/category/cookware",
              img: "/images/products/granite-frying-pan.jpg",
              alt: "Granite non-stick frying pan",
            },
            {
              title: "Flasks & Bottles",
              startsAt: 620,
              href: "/category/flasks",
              img: "/images/products/thermal-flask.jpg",
              alt: "Stainless steel vacuum thermal flask",
            },
            {
              title: "Crockery & Sets",
              startsAt: 820,
              href: "/category/crockery",
              img: "/images/products/melamine-dinner-set.jpg",
              alt: "Heavy melamine dinner set",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex items-stretch overflow-hidden rounded-[12px] border border-line-300 bg-surface transition-colors duration-150 hover:border-green-600"
            >
              <div className="relative min-h-[82px] w-[66px] shrink-0 border-r border-line-300 bg-porcelain-100 sm:h-[112px] sm:w-[112px]">
                <Image
                  src={card.img}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 639px) 72px, 112px"
                  className="object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-center px-2 py-2 sm:px-3.5 sm:py-3">
                <p className="line-clamp-1 text-[12px] font-semibold leading-snug text-ink-900 group-hover:text-green-600 sm:text-[15px]">
                  {card.title}
                </p>
                <p className="mt-0.5 text-[11px] leading-tight text-slate-600 sm:mt-1 sm:text-[13px]">
                  <span className="hidden sm:inline">Starts at: </span>
                  <span className="font-price text-[12px] text-ink-900 sm:text-[14px]">
                    {formatTk(card.startsAt)}
                  </span>
                </p>
                <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wide text-green-600 underline underline-offset-4 sm:mt-2 sm:text-[12px]">
                  Shop now
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 3: Framed Featured Products (5 Visible Cards, Auto-Scrolls 1 Product at a Time) */}
      <section
        aria-labelledby="featured-products-heading"
        className="mt-6 rounded-[12px] border border-line-300 bg-surface p-4 sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-line-300 pb-3">
          <h2
            id="featured-products-heading"
            className="text-[22px] text-ink-900 sm:text-[26px]"
          >
            Featured Products
          </h2>
          <Link
            href="/category/all"
            className="inline-flex min-h-[40px] items-center gap-1 text-[14px] font-semibold text-green-600 hover:underline"
          >
            <span>Shop Now</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <FeaturedProductsCarousel products={featuredProducts} />
      </section>

      {/* SECTION 4: Single Full-Width Operational Banner */}
      <section
        aria-label="Delivery and dispatch notice"
        className="mt-6 flex flex-col items-start justify-between gap-2 rounded-[12px] bg-green-600 px-5 py-4 text-white sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2.5">
          <Truck className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="font-display text-[16px] font-extrabold uppercase tracking-wide text-white">
            Direct Market Dispatch
          </span>
        </div>
        <p className="text-[14px] text-white/90">
          Orders verified with seller daily and shipped after{" "}
          {SITE_CONFIG.marketCloseTime} market close
        </p>
        <span className="font-price shrink-0 text-[16px] text-white">
          DELIVERY FROM {formatTk(SITE_CONFIG.deliveryAreas[0].feeTk)}
        </span>
      </section>

      {/* SECTION 5: Latest Products — Static 15-Card Grid (No Scroll / No Carousel) */}
      <section aria-labelledby="latest-products-heading" className="mt-7">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-line-300 pb-3">
          <h2
            id="latest-products-heading"
            className="text-[22px] text-ink-900 sm:text-[26px]"
          >
            Latest Products
          </h2>
          <Link
            href="/category/all"
            className="inline-flex min-h-[40px] items-center gap-1 text-[14px] font-semibold text-green-600 hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {latestProducts.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      {/* SECTION 6: Dual Full-Bleed Promo Image Banners (Zero HTML Text Overlays) */}
      <section aria-label="Category promotional banners" className="mt-7">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            href="/category/crockery"
            className="relative block aspect-[32/15] w-full overflow-hidden rounded-[12px] border border-line-300 bg-green-600"
          >
            <Image
              src="/images/banners/promo-banner-crockery.jpg"
              alt="Aarot Crockery and Dinnerware — Melamine 12-Piece Dinner Set Tk 1,650"
              fill
              sizes="(max-width: 767px) 96vw, 48vw"
              className="object-cover"
            />
          </Link>

          <Link
            href="/category/kitchen-tools"
            className="relative block aspect-[32/15] w-full overflow-hidden rounded-[12px] border border-line-300 bg-porcelain-100"
          >
            <Image
              src="/images/banners/promo-banner-kitchen.jpg"
              alt="Aarot Kitchen Tools and Prep — Chef Knife Set and Bamboo Board Tk 1,120"
              fill
              sizes="(max-width: 767px) 96vw, 48vw"
              className="object-cover"
            />
          </Link>
        </div>
      </section>

      {/* SECTION 7: Left Feature Poster + 4-Product Grid */}
      <section aria-label="Kitchen storage and essentials" className="mt-7">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <Link
            href="/category/storage"
            className="group flex flex-col justify-between overflow-hidden rounded-[12px] border border-line-300 bg-surface p-5 hover:border-green-600 lg:col-span-1"
          >
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-green-600">
                Pantry &amp; Daily Use
              </p>
              <h2 className="mt-1 text-[22px] leading-tight text-ink-900 group-hover:text-green-600">
                Jars, Flasks &amp; Kitchen Prep
              </h2>
              <p className="mt-1.5 text-[13px] text-slate-600">
                Borosilicate glass jars, 304 steel flasks, and foam-packed
                cookware.
              </p>
            </div>

            <div className="relative my-4 aspect-square w-full overflow-hidden rounded-[8px] border border-line-300 bg-porcelain-100">
              <Image
                src="/images/products/spice-jars.jpg"
                alt="Airtight glass spice jar set"
                fill
                sizes="(max-width: 1023px) 90vw, 18vw"
                className="object-cover"
              />
            </div>

            <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-green-600 group-hover:underline">
              Explore storage
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-4">
            {showcaseRowProducts.map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: 4-Column Trust & Ordering Strip (2x2 on Mobile, 4-Col on Desktop) */}
      <section
        aria-label="Store guarantees and ordering flow"
        className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
      >
        <div className="flex flex-col items-start gap-2 rounded-[12px] border border-line-300 bg-surface p-3 sm:flex-row sm:gap-3 sm:p-4">
          <Clock
            className="mt-0.5 h-5 w-5 shrink-0 text-green-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[13px] font-semibold leading-snug text-ink-900 sm:text-[14px]">
              Daily {SITE_CONFIG.marketCloseTime} Dispatch
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-slate-600 sm:text-[13px]">
              Stock confirmed with seller &amp; shipped after market close
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 rounded-[12px] border border-line-300 bg-surface p-3 sm:flex-row sm:gap-3 sm:p-4">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-green-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[13px] font-semibold leading-snug text-ink-900 sm:text-[14px]">
              Verified Wholesale Stock
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-slate-600 sm:text-[13px]">
              Real product photos &amp; seller warranty on appliances
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 rounded-[12px] border border-line-300 bg-surface p-3 sm:flex-row sm:gap-3 sm:p-4">
          <Truck
            className="mt-0.5 h-5 w-5 shrink-0 text-green-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[13px] font-semibold leading-snug text-ink-900 sm:text-[14px]">
              24h Breakage Cover
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-slate-600 sm:text-[13px]">
              Safe crockery packing with fast photo replacement
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-2 rounded-[12px] border border-line-300 bg-surface p-3 sm:flex-row sm:gap-3 sm:p-4">
          <Wallet
            className="mt-0.5 h-5 w-5 shrink-0 text-green-600"
            aria-hidden="true"
          />
          <div>
            <p className="text-[13px] font-semibold leading-snug text-ink-900 sm:text-[14px]">
              Flexible Payments
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-slate-600 sm:text-[13px]">
              Cash on Delivery, bKash, or Nagad with TrxID
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
