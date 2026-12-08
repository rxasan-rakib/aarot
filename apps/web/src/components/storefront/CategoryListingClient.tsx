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

const PAGE_SIZE = 8;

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

  const filtered = useMemo(() => {
    const minVal = minPrice ? Number(minPrice) : null;
    const maxVal = maxPrice ? Number(maxPrice) : null;

    const list = products.filter((p) => {
      if (!p.isActive) return false;
      if (!isAll && p.categorySlug !== slug) return false;
      if (inStockOnly && p.stockStatus === "out_of_stock") return false;
      if (minVal !== null && !Number.isNaN(minVal) && p.priceTk < minVal) return false;
      if (maxVal !== null && !Number.isNaN(maxVal) && p.priceTk > maxVal) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.priceTk - b.priceTk;
      if (sortBy === "price_desc") return b.priceTk - a.priceTk;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [products, isAll, slug, inStockOnly, minPrice, maxPrice, sortBy]);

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
    <div className="flex flex-col gap-5">
      {/* Category Quick Links */}
      <div>
        <p className="mb-2 text-[14px] font-semibold text-ink-900">Category</p>
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/category/all"
            onClick={() => setMobileFilterOpen(false)}
            className={[
              "inline-flex min-h-[38px] items-center rounded-[8px] border px-3 text-[13px] font-semibold transition-colors duration-150",
              isAll
                ? "border-green-600 bg-green-600 text-white"
                : "border-line-300 bg-surface text-ink-900 hover:border-green-600",
            ].join(" ")}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              onClick={() => setMobileFilterOpen(false)}
              className={[
                "inline-flex min-h-[38px] items-center rounded-[8px] border px-3 text-[13px] font-semibold transition-colors duration-150",
                c.slug === slug
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-line-300 bg-surface text-ink-900 hover:border-green-600",
              ].join(" ")}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-line-300 pt-4">
        <p className="mb-2 text-[14px] font-semibold text-ink-900">
          Price range (Tk)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min" className="text-[12px] text-slate-600">
              Min Tk
            </label>
            <input
              id="filter-min"
              type="number"
              min={0}
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="mt-1 min-h-[44px] w-full rounded-[8px] border border-line-300 bg-surface px-3 text-[15px] text-ink-900"
            />
          </div>
          <div>
            <label htmlFor="filter-max" className="text-[12px] text-slate-600">
              Max Tk
            </label>
            <input
              id="filter-max"
              type="number"
              min={0}
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="10000"
              className="mt-1 min-h-[44px] w-full rounded-[8px] border border-line-300 bg-surface px-3 text-[15px] text-ink-900"
            />
          </div>
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-line-300 pt-4">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px] font-semibold text-ink-900">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-5 w-5 accent-green-600"
          />
          <span>In stock only</span>
        </label>
      </div>

      {hasFilters ? (
        <Button variant="secondary" fullWidth onClick={resetFilters}>
          Clear filters
        </Button>
      ) : null}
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

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Desktop Left Sidebar Filters */}
        <aside
          aria-label="Product filters"
          className="hidden w-[256px] shrink-0 rounded-[12px] border border-line-300 bg-surface p-4 lg:block"
        >
          <h2 className="mb-4 font-sans text-[16px] font-semibold text-ink-900">
            Filters
          </h2>
          {filterFormContent}
        </aside>

        {/* Main Results Column */}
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
                  />
                ))}
              </div>

              {visibleCount < filtered.length ? (
                <div className="mt-8 flex justify-center">
                  <Button
                    variant="secondary"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load more products ({filtered.length - visibleCount} remaining)
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter products"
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
