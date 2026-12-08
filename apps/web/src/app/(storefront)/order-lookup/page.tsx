import React from "react";
import type { Metadata } from "next";
import { OrderLookupClient } from "@/components/storefront/OrderLookupClient";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Check live order status using your order number and mobile number.",
  robots: { index: false, follow: true },
};

export default function OrderLookupPage() {
  return <OrderLookupClient />;
}
