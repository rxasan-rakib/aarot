"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-porcelain-100 px-4 py-12">
      <div className="w-full max-w-[520px] rounded-[12px] border border-line-300 bg-surface p-6 text-center sm:p-8">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-brick-600">
          Something went wrong
        </p>
        <h1 className="mt-2 text-[26px] text-ink-900">
          This page could not load
        </h1>
        <p className="mt-2 text-[15px] text-slate-600">
          Your shopping cart and form entries are safely kept in your browser.
          Try reloading or return to the catalog.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button variant="secondary" onClick={reset}>
            Try again
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-line-300 bg-porcelain-100 px-5 text-[15px] font-semibold text-ink-900 hover:border-green-600"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
