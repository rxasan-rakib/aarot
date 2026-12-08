"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Plus, Search } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { useToastStore } from "@/stores/toastStore";
import { formatTk } from "@/lib/format";
import { StockBadge } from "@/components/ui/Badge";
import type { StockStatus } from "@/lib/types";

export default function AdminProductsPage() {
  const router = useRouter();
  const {
    adminAuthenticated,
    products,
    toggleProductStock,
    toggleProductVisibility,
  } = useAppDataStore();
  const showToast = useToastStore((s) => s.showToast);

  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!adminAuthenticated) router.replace("/admin/login");
  }, [adminAuthenticated, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!adminAuthenticated) return null;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] text-ink-900 sm:text-[32px]">Products</h1>
          <p className="text-[14px] text-slate-600">
            {products.length} total ({products.filter((p) => p.isActive).length}{" "}
            visible on storefront)
          </p>
        </div>

        {/* Single Marigold primary CTA */}
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-marigold-400 px-5 text-[15px] font-semibold text-ink-900 hover:brightness-95"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Product
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 relative max-w-[420px]">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600"
          aria-hidden="true"
        />
        <label htmlFor="admin-product-search" className="sr-only">
          Filter products
        </label>
        <input
          id="admin-product-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by product name or category..."
          className="min-h-[44px] w-full rounded-[8px] border border-line-300 bg-surface pl-10 pr-4 text-[15px] text-ink-900"
        />
      </div>

      {/* Product List */}
      <div className="mt-5 overflow-hidden rounded-[12px] border border-line-300 bg-surface">
        <div className="divide-y divide-line-300">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[8px] border border-line-300 bg-porcelain-100">
                  <Image
                    src={product.images[0]?.url || "/images/products/ceramic-mug-set.jpg"}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[15px] font-semibold text-ink-900">
                      {product.name}
                    </p>
                    {!product.isActive ? (
                      <span className="rounded-[6px] border border-line-300 bg-porcelain-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        Hidden
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-slate-600">
                    <span>{product.categoryName}</span>
                    <span>•</span>
                    <span className="font-price text-[14px] text-ink-900">
                      {formatTk(product.priceTk)}
                    </span>
                    <StockBadge status={product.stockStatus} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor={`stock-${product.id}`}>
                  Stock status for {product.name}
                </label>
                <select
                  id={`stock-${product.id}`}
                  value={product.stockStatus}
                  onChange={(e) => {
                    const next = e.target.value as StockStatus;
                    toggleProductStock(product.id, next);
                    showToast(`Updated stock for ${product.name}`);
                  }}
                  className="min-h-[44px] rounded-[8px] border border-line-300 bg-surface px-3 text-[13px] font-semibold text-ink-900"
                >
                  <option value="in_stock">In stock</option>
                  <option value="few_left">Few left</option>
                  <option value="out_of_stock">Out of stock</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    toggleProductVisibility(product.id);
                    showToast(
                      product.isActive
                        ? `Hidden "${product.name}" from store`
                        : `Published "${product.name}"`
                    );
                  }}
                  aria-label={product.isActive ? "Hide product" : "Show product"}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-line-300 bg-surface px-3 text-[13px] font-semibold text-ink-900 hover:border-green-600 cursor-pointer"
                >
                  {product.isActive ? (
                    <>
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 text-green-600" aria-hidden="true" />
                      Show
                    </>
                  )}
                </button>

                <Link
                  href={`/admin/products/${product.id}`}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] border border-green-600 bg-surface px-3.5 text-[13px] font-semibold text-green-600 hover:bg-porcelain-100"
                >
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
