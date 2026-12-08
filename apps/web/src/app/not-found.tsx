import React from "react";
import Link from "next/link";
import { INITIAL_CATEGORIES } from "@/lib/catalog";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { SearchAutocomplete } from "@/components/storefront/SearchAutocomplete";

export default function NotFound() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[720px] px-4 py-12 sm:px-5">
        <div className="rounded-[12px] border border-line-300 bg-surface p-6 text-center sm:p-8">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-brick-600">
            Page not found (404)
          </p>
          <h1 className="mt-2 text-[28px] text-ink-900 sm:text-[36px]">
            We could not find that page
          </h1>
          <p className="mt-2 text-[15px] text-slate-600">
            The product or link may have moved. Search our catalog or jump to a
            category below.
          </p>

          <div className="mx-auto mt-5 max-w-[480px] text-left">
            <SearchAutocomplete id="notfound-search-input" variant="page" />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {INITIAL_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3.5 text-[14px] font-semibold text-green-600 hover:border-green-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-5 text-[15px] font-semibold text-green-600 hover:bg-porcelain-100"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
