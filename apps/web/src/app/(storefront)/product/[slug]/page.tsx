import React from "react";
import type { Metadata } from "next";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/config";
import { formatTk } from "@/lib/format";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = INITIAL_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} (${formatTk(product.priceTk)})`,
    description: product.shortDescription,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} — ${formatTk(product.priceTk)} | ${SITE_CONFIG.name}`,
      description: product.shortDescription,
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = INITIAL_PRODUCTS.find((p) => p.slug === slug);

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.shortDescription,
        image: product.images.map((i) => `${SITE_CONFIG.url}${i.url}`),
        sku: product.id,
        category: product.categoryName,
        offers: {
          "@type": "Offer",
          url: `${SITE_CONFIG.url}/product/${product.slug}`,
          priceCurrency: SITE_CONFIG.currencyCode,
          price: product.priceTk,
          availability:
            product.stockStatus === "out_of_stock"
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
        },
      }
    : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ProductDetailClient key={slug} slug={slug} />
    </>
  );
}
