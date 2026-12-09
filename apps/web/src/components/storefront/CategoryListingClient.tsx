"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ProductCard } from "./ProductCard";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";

type SortOption = "newest" | "price_asc" | "price_desc";

const PAGE_SIZE = 12;

const PRICE_PRESETS = [
  { label: "Under Tk 1,000", min: "", max: "1000" },
  { label: "Tk 1,000 – Tk 2,500", min: "1000", max: "2500" },
  { label: "Over Tk 2,500", min: "2500", max: "" },
] as const;

export function CategoryListingClient({ slug }: { slug: string }) {
  const categories = useAppDataStore((s) => s.categories);
  const products = useAppDataStore((s) => s.products);

  const isAll = slug === "all";
  const category = categories.find((c) => c.slug === slug);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const filtered = useMemo(() => {
    const minVal = minPrice ? Number(minPrice) : null;
    const maxVal = maxPrice ? Number(maxPrice) : null;

    const list = activeProducts.filter((p) => {
      if (!isAll && p.categorySlug !== slug) return false;
      if (inStockOnly && p.stockStatus === "out_of_stock") return false;
      if (minVal !== null && !Number.isNaN(minVal) && p.priceTk < minVal)
        return false;
      if (maxVal !== null && !Number.isNaN(maxVal) && p.priceTk > maxVal)
        return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.priceTk - b.priceTk;
      if (sortBy === "price_desc") return b.priceTk - a.priceTk;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [activeProducts, isAll, slug, inStockOnly, minPrice, maxPrice, sortBy]);

  if (!isAll && !category) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-5 lg:px-6">
        <EmptyState
          title="Category not found"
          description="This category link may have moved. Explore our active wholesale categories below."
          actionLabel="Back to Home"
          actionHref="/"
        >
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3.5 text-[14px] font-semibold text-green-600 hover:border-green-600"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </EmptyState>
      </div>
    );
  }

  const title = isAll ? "All Products" : category!.name;
  const description = isAll
    ? "Complete wholesale catalog across crockery, kitchen tools, mugs, appliances, and water heaters."
    : category!.description;

  const hasFilters = Boolean(minPrice || maxPrice || inStockOnly);

  const resetFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setVisibleCount(PAGE_SIZE);
  };

  const filterFormContent = (
    <div className="flex flex-col divide-y divide-line-300">
      {/* 1. Categories — Vertical Stacked List (One Below Another) */}
      <div className="pb-4">
        <p className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-slate-600">
          Categories
        </p>
        <ul className="flex flex-col gap-1">
          <li>
            <Link
              href="/category/all"
              onClick={() => setMobileFilterOpen(false)}
              className={[
                "flex min-h-[40px] w-full items-center justify-between rounded-[8px] px-3 py-2 text-[14px] font-semibold transition-colors duration-150",
                isAll
                  ? "bg-green-600 text-white"
                  : "text-ink-900 hover:bg-porcelain-100 hover:text-green-600",
              ].join(" ")}
            >
              <span className="truncate">All Products</span>
              <span
                className={[
                  "ml-2 rounded-[6px] px-1.5 py-0.5 text-[12px] tabular-nums",
                  isAll
                    ? "bg-white/20 text-white"
                    : "bg-porcelain-100 text-slate-600",
                ].join(" ")}
              >
                {activeProducts.length}
              </span>
            </Link>
          </li>

          {categories.map((c) => {
            const active = c.slug === slug;
            const catCount = activeProducts.filter(
              (p) => p.categorySlug === c.slug
            ).length;
            return (
              <li key={c.id}>
                <Link
                  href={`/category/${c.slug}`}
                  onClick={() => setMobileFilterOpen(false)}
                  className={[
                    "flex min-h-[40px] w-full items-center justify-between rounded-[8px] px-3 py-2 text-[14px] font-semibold transition-colors duration-150",
                    active
                      ? "bg-green-600 text-white"
                      : "text-ink-900 hover:bg-porcelain-100 hover:text-green-600",
                  ].join(" ")}
                >
                  <span className="truncate">{c.name}</span>
                  <span
                    className={[
                      "ml-2 rounded-[6px] px-1.5 py-0.5 text-[12px] tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-porcelain-100 text-slate-600",
                    ].join(" ")}
                  >
                    {catCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 2. Price Range */}
      <div className="py-4">
        <p className="mb-2.5 text-[12px] font-semibold uppercase tracking-wider text-slate-600">
          Price Range (Tk)
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min" className="text-[12px] text-slate-600">
              Min
            </label>
            <input
              id="filter-min"
              type="number"
              min={0}
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="mt-1 min-h-[40px] w-full rounded-[8px] border border-line-300 bg-surface px-2.5 text-[14px] text-ink-900 focus:border-green-600"
            />
          </div>
          <div>
            <label htmlFor="filter-max" className="text-[12px] text-slate-600">
              Max
            </label>
            <input
              id="filter-max"
              type="number"
              min={0}
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="10000"
              className="mt-1 min-h-[40px] w-full rounded-[8px] border border-line-300 bg-surface px-2.5 text-[14px] text-ink-900 focus:border-green-600"
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-col gap-1">
          {PRICE_PRESETS.map((preset) => {
            const active =
              minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  if (active) {
                    setMinPrice("");
                    setMaxPrice("");
                  } else {
                    setMinPrice(preset.min);
                    setMaxPrice(preset.max);
                  }
                }}
                className={[
                  "flex min-h-[36px] w-full items-center rounded-[8px] border px-3 text-left text-[13px] font-semibold transition-colors duration-150 cursor-pointer",
                  active
                    ? "border-green-600 bg-porcelain-100 text-green-600"
                    : "border-transparent text-slate-600 hover:bg-porcelain-100 hover:text-ink-900",
                ].join(" ")}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Availability */}
      <div className="pt-4">
        <p className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-slate-600">
          Availability
        </p>
        <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-[8px] px-1 text-[14px] font-semibold text-ink-900">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-green-600"
          />
          <span>In stock only</span>
        </label>

        {hasFilters ? (
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            onClick={resetFilters}
            className="mt-3"
          >
            Clear all filters
          </Button>
        ) : null}
      </div>
    </div>
  );

  const visibleProducts = filtered.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: title },
        ]}
      />

      <div className="border-b border-line-300 pb-5">
        <h1 className="text-[28px] leading-[1.2] text-ink-900 lg:text-[40px]">
          {title}
        </h1>
        <p className="mt-2 max-w-[680px] text-[15px] text-slate-600">
          {description}
        </p>
      </div>

      {/* Mobile Filter & Sort Controls */}
      <div className="mt-4 flex items-center justify-between gap-3 lg:hidden">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMobileFilterOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Filter{hasFilters ? " (Active)" : ""}</span>
        </Button>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-mobile" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-mobile"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[44px] rounded-[8px] border border-line-300 bg-surface px-3 text-[14px] font-semibold text-ink-900"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Two-Column Layout: Sticky Pinned Filters Left + Independently Scrollable Products Right */}
      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Desktop Sticky Pinned Sidebar (Full natural height, no internal scroll — stops cleanly above Footer) */}
        <aside
          aria-label="Product filters"
          className="hidden w-[264px] shrink-0 rounded-[12px] border border-line-300 bg-surface lg:sticky lg:top-[132px] lg:block"
        >
          <div className="flex items-center justify-between border-b border-line-300 px-4 py-3.5">
            <h2 className="font-sans text-[15px] font-semibold text-ink-900">
              Filters
            </h2>
            {hasFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[12px] font-semibold text-green-600 hover:underline cursor-pointer"
              >
                Reset
              </button>
            ) : null}
          </div>
          <div className="p-4">{filterFormContent}</div>
        </aside>

        {/* Scrollable Products Column */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 hidden items-center justify-between lg:flex">
            <p className="text-[14px] text-slate-600">
              Showing{" "}
              <span className="font-semibold text-ink-900">
                {visibleProducts.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-ink-900">
                {filtered.length}
              </span>{" "}
              products
            </p>
            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-desktop"
                className="text-[14px] text-slate-600"
              >
                Sort by
              </label>
              <select
                id="sort-desktop"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[44px] rounded-[8px] border border-line-300 bg-surface px-3 text-[14px] font-semibold text-ink-900"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No products match these filters"
              description="Try widening your price range or clearing the in-stock filter."
              actionLabel="Reset filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={idx < 2}
                    compact
                  />
                ))}
              </div>

              {visibleCount < filtered.length ? (
                <div className="mt-8 flex justify-center">
                  <Button
                    variant="secondary"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load more products ({filtered.length - visibleCount}{" "}
                    remaining)
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer (Opens Left-to-Right) */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filters"
        side="left"
        footer={
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setMobileFilterOpen(false)}
          >
            Show {filtered.length} products
          </Button>
        }
      >
        {filterFormContent}
      </Drawer>
    </div>
  );
}
