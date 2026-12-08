import React from "react";
import type { Metadata } from "next";
import { CartPageClient } from "@/components/storefront/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Cart",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartPageClient />;
}
