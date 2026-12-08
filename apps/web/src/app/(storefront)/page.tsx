import React from "react";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/config";
import { HomeClient } from "@/components/storefront/HomeClient";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Local Wholesale Crockery, Kitchen Tools & Appliances`,
  description: SITE_CONFIG.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <HomeClient />;
}
