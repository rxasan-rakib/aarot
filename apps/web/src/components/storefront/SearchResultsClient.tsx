"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppDataStore } from "@/stores/appDataStore";
import { searchProducts } from "@/lib/search";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SearchAutocomplete } from "./SearchAutocomplete";
import { ProductCard } from "./ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

export function SearchResultsClient() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const products = useAppDataStore((s) => s.products);
  const categories = useAppDataStore((s) => s.categories);

  const results = useMemo(() => {
    if (!query.trim()) return products.filter((p) => p.isActive);
    return searchProducts(products, query);
  }, [products, query]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: query ? `Search: ${query}` : "Search" },
        ]}
      />

      <div className="rounded-[12px] border border-line-300 bg-surface p-4 sm:p-6">
        <h1 className="text-[26px] text-ink-900 lg:text-[36px]">
          {query.trim() ? `Results for "${query.trim()}"` : "Search catalog"}
        </h1>
        <p className="mt-1 text-[14px] text-slate-600">
          {results.length} {results.length === 1 ? "product" : "products"} found
          {query.trim() ? " (typo-tolerant search active)" : ""}
        </p>
        <div className="mt-4 max-w-[560px]">
          <SearchAutocomplete key={query} initialValue={query} id="search-page-input" variant="page" />
        </div>
      </div>

      <div className="mt-6">
        {results.length === 0 ? (
          <EmptyState
            title={`No products found for "${query.trim()}"`}
            description="Check the spelling or browse one of our popular wholesale categories below."
            actionLabel="Browse all products"
            actionHref="/category/all"
          >
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3.5 text-[14px] font-semibold text-green-600 hover:border-green-600"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {results.map((product, idx) => (
              <ProductCard key={product.id} product={product} priority={idx < 2} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
