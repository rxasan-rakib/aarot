import React from "react";
import type { Metadata } from "next";
import { INITIAL_CATEGORIES } from "@/lib/catalog";
import { CategoryListingClient } from "@/components/storefront/CategoryListingClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "all") {
    return {
      title: "All Wholesale Products",
      description:
        "Browse all wholesale crockery, kitchen tools, mugs, cookware, appliances, and water heaters with clear Tk pricing.",
      alternates: { canonical: "/category/all" },
    };
  }
  const cat = INITIAL_CATEGORIES.find((c) => c.slug === slug);
  if (!cat) {
    return { title: "Category Not Found" };
  }
  return {
    title: `${cat.name} — Wholesale Catalog`,
    description: cat.description,
    alternates: { canonical: `/category/${cat.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryListingClient slug={slug} />;
}
