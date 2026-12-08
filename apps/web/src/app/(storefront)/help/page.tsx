import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";
import { formatTk } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export const metadata: Metadata = {
  title: "Help, Delivery & Store Policies",
  description:
    "Delivery charges, crockery breakage and returns policy, COD / bKash / Nagad payment guide, appliance warranty rules, and support contact.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-[860px] px-4 py-6 sm:px-5 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Help & Policies" },
        ]}
      />

      <div className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-8">
        <h1 className="text-[28px] text-ink-900 lg:text-[40px]">
          Help &amp; Policies
        </h1>
        <p className="mt-2 text-[15px] text-slate-600">
          Clear rules for ordering, delivery, fragile crockery handling, mobile
          payments, and appliance warranties.
        </p>

        {/* Quick Section Jump Links */}
        <div className="mt-5 flex flex-wrap gap-2 border-y border-line-300 py-3">
          {[
            { href: "#delivery", label: "Delivery" },
            { href: "#returns", label: "Returns & Breakage" },
            { href: "#payments", label: "Payment Methods" },
            { href: "#warranty", label: "Appliance Warranty" },
            { href: "#contact", label: "Contact" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[40px] items-center rounded-[8px] border border-line-300 bg-porcelain-100 px-3 text-[14px] font-semibold text-green-600 hover:border-green-600"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-8 text-[15px] leading-relaxed text-slate-600">
          <section id="delivery" className="scroll-mt-24">
            <h2 className="text-[22px] text-ink-900">1. Delivery &amp; Dispatch</h2>
            <p className="mt-2">
              All orders are verified directly with the local wholesale seller
              and dispatched after the market closes at{" "}
              <strong className="text-ink-900">{SITE_CONFIG.marketCloseTime}</strong>{" "}
              every operating day.
            </p>
            <div className="mt-3 overflow-hidden rounded-[8px] border border-line-300">
              <table className="w-full text-left text-[14px]">
                <thead className="border-b border-line-300 bg-porcelain-100 text-ink-900">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Area</th>
                    <th className="px-4 py-2.5 font-semibold">Charge</th>
                    <th className="px-4 py-2.5 font-semibold">Estimated Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-300 bg-surface">
                  {SITE_CONFIG.deliveryAreas.map((area) => (
                    <tr key={area.id}>
                      <td className="px-4 py-2.5 text-ink-900">{area.label}</td>
                      <td className="px-4 py-2.5 font-semibold text-ink-900">
                        {formatTk(area.feeTk)}
                      </td>
                      <td className="px-4 py-2.5">{area.eta}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="returns" className="scroll-mt-24 border-t border-line-300 pt-6">
            <h2 className="text-[22px] text-ink-900">
              2. Returns &amp; Breakage (Crockery &amp; Glass)
            </h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                Fragile crockery, mugs, and glass jars are packed with foam and
                double-walled cardboard before dispatch.
              </li>
              <li>
                Inspect your parcel in front of the delivery rider whenever
                possible. If an item arrives cracked, chipped, or wrong, send a
                clear photo and your order number on WhatsApp within{" "}
                <strong className="text-ink-900">24 hours of delivery</strong>.
              </li>
              <li>
                Verified transit breakage or wrong items are replaced at zero
                extra delivery cost or refunded via bKash/Nagad.
              </li>
              <li>
                Unused items in original unopened packaging may be returned
                within 3 days (courier return fee applies for change-of-mind
                returns).
              </li>
            </ul>
          </section>

          <section id="payments" className="scroll-mt-24 border-t border-line-300 pt-6">
            <h2 className="text-[22px] text-ink-900">3. Payment Methods</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                <strong className="text-ink-900">Cash on Delivery (COD):</strong>{" "}
                Pay the full amount directly to the courier when you receive
                your parcel.
              </li>
              <li>
                <strong className="text-ink-900">bKash / Nagad:</strong> Send
                the exact order total to{" "}
                <span className="font-semibold text-ink-900">
                  {SITE_CONFIG.payments.bkash.number}
                </span>{" "}
                ({SITE_CONFIG.payments.bkash.accountType}) and paste your
                Transaction ID during checkout.
              </li>
              <li>
                We do not store or process debit/credit card numbers on this
                website.
              </li>
            </ul>
          </section>

          <section id="warranty" className="scroll-mt-24 border-t border-line-300 pt-6">
            <h2 className="text-[22px] text-ink-900">
              4. Warranty Rules for Appliances &amp; Water Heaters
            </h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                Every electric kettle, water heater (geyser), and kitchen
                appliance carries the specific seller warranty printed on its
                product page (typically 6 months to 1 year on heating elements).
              </li>
              <li>
                Keep your <strong className="text-ink-900">Order Number</strong>{" "}
                as your warranty receipt — no paper card is needed.
              </li>
              <li>
                Warranty covers manufacturing and heating-coil defects under
                normal voltage use; physical impact damage or unauthorized
                repair is excluded.
              </li>
            </ul>
          </section>

          <section id="contact" className="scroll-mt-24 border-t border-line-300 pt-6">
            <h2 className="text-[22px] text-ink-900">5. Contact &amp; Support</h2>
            <p className="mt-2">
              Need bulk wholesale pricing, stock confirmation, or help with an
              order? Reach our team directly:
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${SITE_CONFIG.ownerWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-4 text-[15px] font-semibold text-green-600 hover:bg-porcelain-100"
              >
                WhatsApp: {SITE_CONFIG.supportPhone}
              </a>
              <Link
                href="/order-lookup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-line-300 bg-porcelain-100 px-4 text-[15px] font-semibold text-ink-900 hover:border-green-600"
              >
                Track an existing order
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
