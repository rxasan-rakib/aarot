import React from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";
import { INITIAL_CATEGORIES } from "@/lib/catalog";

const footerLinkClass =
  "inline-flex items-center py-0.5 text-slate-600 transition-colors duration-150 hover:text-green-600 hover:underline underline-offset-4";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-line-300 bg-surface">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-5 lg:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {/* Brand & Socials */}
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center font-display text-[26px] font-extrabold tracking-tight text-green-600 transition-opacity duration-150 hover:opacity-85"
            >
              <span>{SITE_CONFIG.name.toLowerCase()}</span>
              <span className="text-marigold-400" aria-hidden="true">
                .
              </span>
            </Link>
            <p className="mt-3 text-[14px] text-slate-600">
              {SITE_CONFIG.tagline}. Real product photos and plain Tk pricing
              from verified local wholesale stock.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href={SITE_CONFIG.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Aarot on Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-300 bg-porcelain-100 text-ink-900 transition-colors duration-150 hover:border-green-600 hover:bg-green-600 hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.29-.04-1.3-.14-2.48-.14-2.45 0-4.13 1.5-4.13 4.24V9.6H7.4v3.2h2.78V21h3.32Z" />
                </svg>
              </a>
              <a
                href={SITE_CONFIG.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Aarot on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-300 bg-porcelain-100 text-ink-900 transition-colors duration-150 hover:border-green-600 hover:bg-green-600 hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={SITE_CONFIG.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Aarot on YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-300 bg-porcelain-100 text-ink-900 transition-colors duration-150 hover:border-green-600 hover:bg-green-600 hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81ZM10 15.25v-6.5L15.6 12 10 15.25Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-sans text-[14px] font-semibold text-ink-900">
              Information
            </h3>
            <ul className="mt-3 flex flex-col gap-2 text-[14px]">
              <li>
                <Link href="/" className={footerLinkClass}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/category/all" className={footerLinkClass}>
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/order-lookup" className={footerLinkClass}>
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/help#contact" className={footerLinkClass}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Shop By */}
          <div>
            <h3 className="font-sans text-[14px] font-semibold text-ink-900">
              Shop By
            </h3>
            <ul className="mt-3 flex flex-col gap-2 text-[14px]">
              {INITIAL_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className={footerLinkClass}
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policy */}
          <div className="col-span-2 lg:col-span-1">
            <h3 className="font-sans text-[14px] font-semibold text-ink-900">
              Policy
            </h3>
            <ul className="mt-3 flex flex-col gap-2 text-[14px]">
              <li>
                <Link href="/help#delivery" className={footerLinkClass}>
                  Delivery &amp; Shipping
                </Link>
              </li>
              <li>
                <Link href="/help#returns" className={footerLinkClass}>
                  Returns &amp; Breakage
                </Link>
              </li>
              <li>
                <Link href="/help#payments" className={footerLinkClass}>
                  Payment Methods
                </Link>
              </li>
              <li>
                <Link href="/help#warranty" className={footerLinkClass}>
                  Appliance Warranty
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className={footerLinkClass}>
                  Owner Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line-300 pt-5 text-[13px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name} Inc Ltd. All Rights
            Reserved.
          </p>
          <p>
            All prices in Tk · Shipped daily after {SITE_CONFIG.marketCloseTime}
          </p>
        </div>
      </div>
    </footer>
  );
}
