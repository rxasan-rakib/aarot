import React from "react";
import type { Metadata } from "next";
import { OrderConfirmationClient } from "@/components/storefront/OrderConfirmationClient";

export const metadata: Metadata = {
  title: "Order Confirmed",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <OrderConfirmationClient code={code} />;
}
