import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
