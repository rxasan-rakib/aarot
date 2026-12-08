"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { searchCategories, searchProducts } from "@/lib/search";
import { formatTk } from "@/lib/format";

interface SearchAutocompleteProps {
  initialValue?: string;
  placeholder?: string;
  id?: string;
  variant?: "navbar" | "page";
  onNavigate?: () => void;
}

export function SearchAutocomplete({
  initialValue = "",
  placeholder = "Search mugs, kettle, geyser, frying pan...",
  id = "catalog-search",
  variant = "navbar",
  onNavigate,
}: SearchAutocompleteProps) {
  const router = useRouter();
  const products = useAppDataStore((s) => s.products);
  const categories = useAppDataStore((s) => s.categories);

  const [query, setQuery] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const matchedProducts = useMemo(
    () =>
      query.trim().length >= 1
        ? searchProducts(products, query).slice(0, 5)
        : [],
    [products, query]
  );

  const matchedCategories = useMemo(
    () =>
      query.trim().length >= 1
        ? searchCategories(categories, query).slice(0, 3)
        : [],
    [categories, query]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const hasDropdown =
    open &&
    query.trim().length >= 1 &&
    (matchedProducts.length > 0 || matchedCategories.length > 0);

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="relative flex w-full items-center"
      >
        <label htmlFor={id} className="sr-only">
          Search products and categories
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-600"
          aria-hidden="true"
        />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          autoComplete="off"
          className={[
            "min-h-[44px] w-full rounded-[8px] bg-surface pl-10 text-[15px] text-ink-900 placeholder:text-slate-600 transition-colors duration-150 [&::-webkit-search-cancel-button]:appearance-none",
            query ? "pr-[84px]" : "pr-4",
            variant === "navbar"
              ? "border border-transparent focus:border-ink-900"
              : "border border-line-300 focus:border-green-600",
          ].join(" ")}
        />
        {query ? (
          <div className="absolute right-1.5 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOpen(false);
              }}
              aria-label="Clear search"
              className="flex h-9 w-9 items-center justify-center rounded-[6px] text-slate-600 hover:bg-porcelain-100 hover:text-ink-900 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="submit"
              aria-label="Submit search"
              className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-green-600 text-white hover:brightness-95 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </form>

      {hasDropdown ? (
        <div
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[12px] border border-line-300 bg-surface text-ink-900"
          role="listbox"
          aria-label="Search suggestions"
        >
          {matchedCategories.length > 0 ? (
            <div className="border-b border-line-300 px-3 py-2.5">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Categories
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchedCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className="inline-flex min-h-[36px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3 text-[13px] font-semibold text-green-600 hover:border-green-600"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {matchedProducts.length > 0 ? (
            <ul className="divide-y divide-line-300">
              {matchedProducts.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-3 px-3 py-2.5 transition-colors duration-150 hover:bg-porcelain-100"
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[8px] border border-line-300 bg-porcelain-100">
                      <Image
                        src={
                          product.images[0]?.url ||
                          "/images/products/ceramic-mug-set.jpg"
                        }
                        alt={product.images[0]?.alt || product.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-ink-900">
                        {product.name}
                      </p>
                      <p className="text-[12px] text-slate-600">
                        {product.categoryName}
                      </p>
                    </div>
                    <span className="font-price shrink-0 text-[15px] text-ink-900">
                      {formatTk(product.priceTk)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <Link
            href={`/search?q=${encodeURIComponent(query.trim())}`}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="block border-t border-line-300 bg-porcelain-100 px-4 py-2.5 text-center text-[13px] font-semibold text-green-600 hover:underline"
          >
            See all results for &ldquo;{query.trim()}&rdquo;
          </Link>
        </div>
      ) : null}
    </div>
  );
}
