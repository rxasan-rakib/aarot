"use client";

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  LayoutGrid,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { useAppDataStore } from "@/stores/appDataStore";
import { useCurrentUser } from "@/stores/authStore";
import { getCartCount, useCartStore } from "@/stores/cartStore";
import { useMounted } from "@/lib/useMounted";
import { searchCategories, searchProducts } from "@/lib/search";
import { formatTk } from "@/lib/format";
import { Drawer } from "@/components/ui/Drawer";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const categories = useAppDataStore((s) => s.categories);
  const products = useAppDataStore((s) => s.products);
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const mounted = useMounted();
  const currentUser = useCurrentUser();
  const signedInUser = mounted ? currentUser : null;

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const count = mounted ? getCartCount(items) : 0;
  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const matchedProducts = useMemo(
    () =>
      deferredQuery.trim().length >= 1
        ? searchProducts(activeProducts, deferredQuery).slice(0, 5)
        : [],
    [activeProducts, deferredQuery]
  );

  const matchedCategories = useMemo(
    () =>
      deferredQuery.trim().length >= 1
        ? searchCategories(categories, deferredQuery).slice(0, 3)
        : [],
    [categories, deferredQuery]
  );

  const openMegaMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaMenuOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setMegaMenuOpen(false);
      closeTimerRef.current = null;
    }, 120);
  };

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inHeader = headerRef.current?.contains(target) ?? false;
      const inMobileSearch = mobileSearchRef.current?.contains(target) ?? false;
      if (!inHeader && !inMobileSearch) {
        setSearchOpen(false);
        setMegaMenuOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEscape);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const navCategories = categories.slice(0, 6);
  const hasSuggestions =
    searchOpen &&
    query.trim().length >= 1 &&
    (matchedProducts.length > 0 || matchedCategories.length > 0);

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-line-300 bg-surface text-ink-900"
      >
        {/* Row 1: Minimal Brand Wordmark | Pure Search Bar | Utilities */}
        <div className="mx-auto flex h-[64px] max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-5 lg:h-[72px] lg:gap-6 lg:px-6">
          {/* Left: Mobile Menu + Clean Minimal Brand Wordmark matching banners */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open categories and navigation menu"
              className="flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-line-300 bg-porcelain-100 text-ink-900 hover:border-green-600 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              onClick={() => setMegaMenuOpen(false)}
              className="flex min-h-[44px] shrink-0 items-center rounded-[8px] pr-1 font-display text-[28px] font-extrabold tracking-tight text-green-600 transition-opacity duration-150 hover:opacity-90 sm:text-[30px]"
            >
              <span>{SITE_CONFIG.name.toLowerCase()}</span>
              <span className="text-marigold-400" aria-hidden="true">
                .
              </span>
            </Link>
          </div>

          {/* Center: Desktop Pure Search Bar */}
          <div className="relative hidden max-w-[540px] flex-1 lg:block">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="flex h-[44px] w-full items-stretch overflow-hidden rounded-[8px] border border-line-300 bg-surface focus-within:border-green-600"
            >
              <label htmlFor="desktop-search-input" className="sr-only">
                Search products
              </label>
              <input
                id="desktop-search-input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search mugs, crockery, kettle, geyser, pan..."
                autoComplete="off"
                className="min-w-0 flex-1 bg-surface px-4 text-[15px] text-ink-900 placeholder:text-slate-600 focus:outline-none"
              />

              <button
                type="submit"
                aria-label="Search catalog"
                className="flex w-[48px] shrink-0 items-center justify-center bg-green-600 text-white transition-colors duration-150 hover:brightness-95 cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Instant Typo-Tolerant Suggestions Dropdown */}
            {hasSuggestions ? (
              <div
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[12px] border border-line-300 bg-surface"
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
                          onClick={() => setSearchOpen(false)}
                          className="inline-flex min-h-[34px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3 text-[13px] font-semibold text-green-600 hover:border-green-600"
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
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 hover:bg-porcelain-100"
                        >
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[6px] border border-line-300 bg-porcelain-100">
                            <Image
                              src={
                                product.images[0]?.url ||
                                "/images/products/ceramic-mug-set.jpg"
                              }
                              alt={product.name}
                              fill
                              sizes="40px"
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
                  onClick={() => setSearchOpen(false)}
                  className="block border-t border-line-300 bg-porcelain-100 px-4 py-2 text-center text-[13px] font-semibold text-green-600 hover:underline"
                >
                  View all results for &ldquo;{query.trim()}&rdquo;
                </Link>
              </div>
            ) : null}
          </div>

          {/* Right: Clean Icon-over-Label Utilities */}
          <nav
            aria-label="Order utilities"
            className="flex items-center gap-2 sm:gap-4"
          >
            <Link
              href="/order-lookup"
              onClick={() => setMegaMenuOpen(false)}
              className="hidden min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-2 text-ink-900 transition-colors duration-150 hover:text-green-600 md:flex"
            >
              <PackageSearch className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-none sm:text-[12px]">
                Track Order
              </span>
            </Link>

            <Link
              href="/help"
              onClick={() => setMegaMenuOpen(false)}
              className="hidden min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-2 text-ink-900 transition-colors duration-150 hover:text-green-600 md:flex"
            >
              <HelpCircle className="h-5 w-5" aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-none sm:text-[12px]">
                Help
              </span>
            </Link>

            <Link
              href={signedInUser ? "/account" : "/account/login"}
              onClick={() => setMegaMenuOpen(false)}
              aria-label={signedInUser ? "Open your profile" : "Sign in or sign up"}
              className="relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-2 text-ink-900 transition-colors duration-150 hover:text-green-600"
            >
              <span className="relative">
                <User className="h-5 w-5" aria-hidden="true" />
                {signedInUser ? (
                  <span
                    className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-green-600"
                    aria-hidden="true"
                  />
                ) : null}
              </span>
              <span className="max-w-[68px] truncate text-[11px] font-semibold leading-none sm:text-[12px]">
                {signedInUser ? signedInUser.name.split(" ")[0] : "Profile"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMegaMenuOpen(false);
                openDrawer();
              }}
              aria-label={`Open shopping cart with ${count} items`}
              className="relative hidden min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[8px] px-2 text-ink-900 transition-colors duration-150 hover:text-green-600 cursor-pointer md:flex"
            >
              <span className="relative">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                <span
                  className="absolute -right-2.5 -top-1.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-green-600 px-1 py-0.5 text-[10px] font-bold leading-none text-white tabular-nums"
                  aria-live="polite"
                >
                  {count}
                </span>
              </span>
              <span className="text-[11px] font-semibold leading-none sm:text-[12px]">
                Cart
              </span>
            </button>
          </nav>
        </div>

        {/* Row 2 (Desktop): HOME -> ALL CATEGORIES (Hover-Open) -> Individual Categories */}
        <div className="relative hidden border-t border-line-300 bg-porcelain-100 lg:block">
          <nav
            aria-label="Main categories"
            className="mx-auto flex h-[44px] max-w-[1280px] items-center justify-center gap-6 px-6 text-[13px] font-semibold uppercase tracking-wide"
          >
            {/* 1. HOME */}
            <Link
              href="/"
              onClick={() => setMegaMenuOpen(false)}
              className={[
                "py-2 transition-colors duration-150",
                pathname === "/"
                  ? "text-green-600"
                  : "text-ink-900 hover:text-green-600",
              ].join(" ")}
            >
              Home
            </Link>

            {/* 2. ALL CATEGORIES (Opens mega-panel on hover, navigates to /category/all on click) */}
            <div
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMegaMenu}
              className="flex h-full items-center"
            >
              <Link
                href="/category/all"
                onClick={() => setMegaMenuOpen(false)}
                aria-expanded={megaMenuOpen}
                className={[
                  "inline-flex h-full items-center gap-1.5 uppercase transition-colors duration-150",
                  pathname === "/category/all" || megaMenuOpen
                    ? "text-green-600"
                    : "text-green-600 hover:opacity-85",
                ].join(" ")}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Categories</span>
                <ChevronDown
                  className={[
                    "h-3.5 w-3.5 transition-transform duration-150",
                    megaMenuOpen ? "rotate-180" : "",
                  ].join(" ")}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* 3. Individual Categories */}
            {navCategories.map((cat) => {
              const active = pathname === `/category/${cat.slug}`;
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMegaMenuOpen(false)}
                  className={[
                    "py-2 transition-colors duration-150",
                    active
                      ? "text-green-600"
                      : "text-ink-900 hover:text-green-600",
                  ].join(" ")}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>

          {/* Hover-Persistent Mega-Panel for 20+ Categories */}
          {megaMenuOpen ? (
            <div
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMegaMenu}
              className="absolute left-0 right-0 top-full z-50 border-t border-b border-line-300 bg-surface animate-fade-in"
            >
              <div className="mx-auto max-w-[1280px] px-6 py-5">
                <div className="mb-3 flex items-center justify-between border-b border-line-300 pb-2.5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                    All Categories ({categories.length})
                  </p>
                  <Link
                    href="/category/all"
                    onClick={() => setMegaMenuOpen(false)}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-green-600 hover:underline"
                  >
                    <span>View all {activeProducts.length} products</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
                <div className="grid max-h-[55vh] grid-cols-4 gap-2 overflow-y-auto pr-1">
                  {categories.map((cat) => {
                    const catCount = activeProducts.filter(
                      (p) => p.categorySlug === cat.slug
                    ).length;
                    return (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onClick={() => setMegaMenuOpen(false)}
                        className="group flex items-center gap-3 rounded-[8px] border border-transparent p-2 transition-colors duration-150 hover:border-line-300 hover:bg-porcelain-100"
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[6px] border border-line-300 bg-porcelain-100">
                          <Image
                            src={cat.image}
                            alt={cat.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-ink-900 group-hover:text-green-600">
                            {cat.name}
                          </p>
                          <p className="text-[12px] text-slate-600">
                            {catCount} {catCount === 1 ? "item" : "items"}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {/* Mobile Pure Search Strip with Instant Typo-Tolerant Suggestions */}
      <div
        ref={mobileSearchRef}
        className="relative z-30 border-b border-line-300 bg-surface px-4 py-2.5 sm:px-5 lg:hidden"
      >
        <div className="relative">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="flex h-[44px] w-full items-stretch overflow-hidden rounded-[8px] border border-line-300 bg-surface focus-within:border-green-600"
          >
            <label htmlFor="mobile-search-input" className="sr-only">
              Search products
            </label>
            <input
              id="mobile-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search mugs, crockery, kettle, geyser..."
              autoComplete="off"
              className="min-w-0 flex-1 px-3.5 text-[15px] text-ink-900 placeholder:text-slate-600 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="flex w-[46px] shrink-0 items-center justify-center bg-green-600 text-white cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {hasSuggestions ? (
            <div
              className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[12px] border border-line-300 bg-surface"
              role="listbox"
              aria-label="Mobile search suggestions"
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
                        onClick={() => setSearchOpen(false)}
                        className="inline-flex min-h-[34px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3 text-[13px] font-semibold text-green-600 hover:border-green-600"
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
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 hover:bg-porcelain-100"
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[6px] border border-line-300 bg-porcelain-100">
                          <Image
                            src={
                              product.images[0]?.url ||
                              "/images/products/ceramic-mug-set.jpg"
                            }
                            alt={product.name}
                            fill
                            sizes="40px"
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
                        <span className="font-price shrink-0 text-[14px] text-ink-900">
                          {formatTk(product.priceTk)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}

              <Link
                href={`/search?q=${encodeURIComponent(query.trim())}`}
                onClick={() => setSearchOpen(false)}
                className="block border-t border-line-300 bg-porcelain-100 px-4 py-2.5 text-center text-[13px] font-semibold text-green-600 hover:underline"
              >
                View all results for &ldquo;{query.trim()}&rdquo;
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Scalable Categories Drawer (Opens Left-to-Right with Brand Logo at top) */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Navigation menu"
        side="left"
        headerContent={
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex items-baseline font-display text-[26px] font-extrabold leading-none tracking-tight text-green-600"
          >
            <span>{SITE_CONFIG.name.toLowerCase()}</span>
            <span className="text-marigold-400" aria-hidden="true">
              .
            </span>
          </Link>
        }
        footer={
          <div className="flex flex-col gap-2">
            <Link
              href={signedInUser ? "/account" : "/account/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-[8px] border border-green-600 bg-surface px-3.5 text-[14px] font-semibold text-green-600"
            >
              <span>
                {signedInUser ? `Profile (${signedInUser.name})` : "Sign In / Sign Up"}
              </span>
              <ArrowRight className="h-4 w-4 text-green-600" aria-hidden="true" />
            </Link>
            <Link
              href="/order-lookup"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-[8px] border border-line-300 bg-porcelain-100 px-3.5 text-[14px] font-semibold text-ink-900"
            >
              <span>Track Order</span>
              <ArrowRight className="h-4 w-4 text-green-600" aria-hidden="true" />
            </Link>
            <Link
              href="/help"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-[8px] border border-line-300 bg-surface px-3.5 text-[14px] font-semibold text-ink-900"
            >
              <span>Help &amp; Policies</span>
              <ArrowRight className="h-4 w-4 text-green-600" aria-hidden="true" />
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-1.5">
          <Link
            href="/category/all"
            onClick={() => setMobileMenuOpen(false)}
            className="flex min-h-[46px] items-center justify-between rounded-[8px] border border-line-300 bg-porcelain-100 px-3.5 text-[15px] font-semibold text-green-600"
          >
            <span>All Products</span>
            <span className="text-[13px] text-slate-600">
              {activeProducts.length}
            </span>
          </Link>

          <p className="mt-3 mb-1 px-1 text-[12px] font-semibold uppercase tracking-wider text-slate-600">
            All Categories ({categories.length})
          </p>

          {categories.map((cat) => {
            const catCount = activeProducts.filter(
              (p) => p.categorySlug === cat.slug
            ).length;
            return (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[50px] items-center gap-3 rounded-[8px] border border-transparent p-2 hover:border-line-300 hover:bg-porcelain-100"
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[6px] border border-line-300 bg-porcelain-100">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink-900">
                  {cat.name}
                </span>
                <span className="text-[13px] text-slate-600">{catCount}</span>
              </Link>
            );
          })}
        </div>
      </Drawer>
    </>
  );
}
