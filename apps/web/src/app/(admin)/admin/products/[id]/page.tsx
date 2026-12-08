"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { useToastStore } from "@/stores/toastStore";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import type { Product, StockStatus } from "@/lib/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminProductEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { adminAuthenticated, products, categories, upsertProduct } =
    useAppDataStore();
  const showToast = useToastStore((s) => s.showToast);

  const isNew = id === "new";
  const existing = isNew ? undefined : products.find((p) => p.id === id);

  const [name, setName] = useState(existing?.name ?? "");
  const [categorySlug, setCategorySlug] = useState(
    existing?.categorySlug ?? categories[0]?.slug ?? "mugs"
  );
  const [seller, setSeller] = useState(
    existing?.seller ?? "Chawkbazar Crockery House"
  );
  const [priceTk, setPriceTk] = useState(
    existing ? String(existing.priceTk) : ""
  );
  const [compareAtPriceTk, setCompareAtPriceTk] = useState(
    existing?.compareAtPriceTk ? String(existing.compareAtPriceTk) : ""
  );
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    existing?.stockStatus ?? "in_stock"
  );
  const [minOrderQty, setMinOrderQty] = useState(
    existing?.minOrderQty ? String(existing.minOrderQty) : "1"
  );
  const [bulkPriceNote, setBulkPriceNote] = useState(
    existing?.bulkPriceNote ?? ""
  );
  const [warrantyNote, setWarrantyNote] = useState(
    existing?.warrantyNote ?? ""
  );
  const [shortDescription, setShortDescription] = useState(
    existing?.shortDescription ?? ""
  );
  const [specsText, setSpecsText] = useState(
    existing
      ? existing.specs.map((s) => `${s.label}: ${s.value}`).join("\n")
      : "Material: \nCapacity / Size: "
  );
  const [isFeatured, setIsFeatured] = useState(existing?.isFeatured ?? false);
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);
  const [imageUrl, setImageUrl] = useState(
    existing?.images[0]?.url ?? "/images/products/ceramic-mug-set.jpg"
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!adminAuthenticated) router.replace("/admin/login");
  }, [adminAuthenticated, router]);

  if (!adminAuthenticated) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
        showToast("Photo attached (ready to save)");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(priceTk);
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError("Enter a product name and a valid price in Tk.");
      return;
    }
    setError("");

    const selectedCat =
      categories.find((c) => c.slug === categorySlug) ?? categories[0];

    const parsedSpecs = specsText
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.includes(":"))
      .map((line) => {
        const [label, ...rest] = line.split(":");
        return { label: label.trim(), value: rest.join(":").trim() };
      })
      .filter((s) => s.label && s.value);

    const compareVal = compareAtPriceTk ? Number(compareAtPriceTk) : undefined;
    const moqVal = Math.max(1, Number(minOrderQty) || 1);

    const nextProduct: Product = {
      id: existing?.id ?? `prod-${Date.now()}`,
      slug: existing?.slug ?? `${slugify(name)}-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      categorySlug: selectedCat.slug,
      categoryName: selectedCat.name,
      seller: seller.trim() || "Verified Local Seller",
      priceTk: Math.round(numericPrice),
      compareAtPriceTk:
        compareVal && !Number.isNaN(compareVal) && compareVal > numericPrice
          ? Math.round(compareVal)
          : undefined,
      images: [{ url: imageUrl, alt: name.trim() }],
      shortDescription: shortDescription.trim(),
      specs: parsedSpecs,
      variants: existing?.variants,
      stockStatus,
      minOrderQty: moqVal,
      bulkPriceNote: bulkPriceNote.trim() || undefined,
      warrantyNote: warrantyNote.trim() || undefined,
      searchKeywords: existing?.searchKeywords ?? name.toLowerCase().split(/\s+/),
      isFeatured,
      isActive,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    upsertProduct(nextProduct);
    showToast(isNew ? "Product created" : "Product updated");
    router.push("/admin/products");
  };

  return (
    <div className="mx-auto max-w-[820px] px-4 py-6 sm:px-5 lg:py-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h1 className="text-[26px] text-ink-900 sm:text-[32px]">
          {isNew ? "Add new product" : "Edit product"}
        </h1>
        <Link
          href="/admin/products"
          className="text-[14px] font-semibold text-green-600 hover:underline"
        >
          ← Back to products
        </Link>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-4 rounded-[8px] border border-brick-600 bg-surface p-3 text-[14px] font-semibold text-brick-600"
        >
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        className="flex flex-col gap-5 rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6"
      >
        {/* Image Uploader */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[12px] border border-line-300 bg-porcelain-100">
            <Image
              src={imageUrl}
              alt={name || "Product preview"}
              fill
              sizes="112px"
              unoptimized={imageUrl.startsWith("data:")}
              className="object-cover"
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[14px] font-semibold text-ink-900">
              Product photograph
            </p>
            <p className="text-[13px] text-slate-600">
              Square 1:1 photo on a clean light background recommended.
            </p>
            <label className="inline-flex min-h-[44px] w-fit cursor-pointer items-center gap-2 rounded-[8px] border border-green-600 bg-surface px-4 text-[14px] font-semibold text-green-600 hover:bg-porcelain-100">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              id="prod-name"
              label="Product name"
              required
              placeholder="e.g., Stoneware Ceramic Coffee Mug Set (2 pcs)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <Select
            id="prod-category"
            label="Category"
            required
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </Select>

          <Input
            id="prod-seller"
            label="Seller name"
            value={seller}
            onChange={(e) => setSeller(e.target.value)}
          />

          <Input
            id="prod-price"
            label="Selling price (Tk)"
            type="number"
            min={1}
            required
            value={priceTk}
            onChange={(e) => setPriceTk(e.target.value)}
          />

          <Input
            id="prod-compare-price"
            label="Compare-at price (optional, shows Sale)"
            type="number"
            min={0}
            value={compareAtPriceTk}
            onChange={(e) => setCompareAtPriceTk(e.target.value)}
          />

          <Select
            id="prod-stock"
            label="Stock status"
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value as StockStatus)}
          >
            <option value="in_stock">In stock</option>
            <option value="few_left">Few left</option>
            <option value="out_of_stock">Out of stock</option>
          </Select>

          <Input
            id="prod-moq"
            label="Minimum order quantity"
            type="number"
            min={1}
            value={minOrderQty}
            onChange={(e) => setMinOrderQty(e.target.value)}
          />

          <div className="sm:col-span-2">
            <Input
              id="prod-bulk-note"
              label="Bulk price note (optional)"
              placeholder="e.g., Order 6+ sets for Tk 390/set"
              value={bulkPriceNote}
              onChange={(e) => setBulkPriceNote(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Input
              id="prod-warranty"
              label="Warranty note (for appliances / water heaters)"
              placeholder="e.g., 6-month seller replacement warranty"
              value={warrantyNote}
              onChange={(e) => setWarrantyNote(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Textarea
              id="prod-desc"
              label="Short description"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Textarea
              id="prod-specs"
              label="Specifications (one per line as Label: Value)"
              value={specsText}
              onChange={(e) => setSpecsText(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-line-300 pt-4">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] font-semibold text-ink-900">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-5 w-5 accent-green-600"
            />
            Show in Home Featured
          </label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] font-semibold text-ink-900">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 accent-green-600"
            />
            Visible on storefront
          </label>
        </div>

        <div className="flex flex-col gap-3 border-t border-line-300 pt-4 sm:flex-row">
          <Button type="submit" variant="primary" className="sm:min-w-[180px]">
            {isNew ? "Publish product" : "Save changes"}
          </Button>
          <Link
            href="/admin/products"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-5 text-[15px] font-semibold text-green-600 hover:bg-porcelain-100"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
