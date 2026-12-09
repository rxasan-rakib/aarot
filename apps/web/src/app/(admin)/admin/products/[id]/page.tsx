"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { useToastStore } from "@/stores/toastStore";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import type {
  Product,
  ProductImage,
  ProductVariant,
  StockStatus,
} from "@/lib/types";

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
  const adminAuthenticated = useAppDataStore((s) => s.adminAuthenticated);
  const products = useAppDataStore((s) => s.products);
  const categories = useAppDataStore((s) => s.categories);
  const upsertProduct = useAppDataStore((s) => s.upsertProduct);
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

  // Multi-image gallery state (Section 10: images (several))
  const [images, setImages] = useState<ProductImage[]>(
    existing?.images && existing.images.length > 0
      ? existing.images
      : [{ url: "/images/products/ceramic-mug-set.jpg", alt: "Product photo" }]
  );

  // Variants editor state (Section 10: variants (size or color))
  const [variants, setVariants] = useState<ProductVariant[]>(
    existing?.variants ?? []
  );

  const [error, setError] = useState("");

  useEffect(() => {
    if (!adminAuthenticated) router.replace("/admin/login");
  }, [adminAuthenticated, router]);

  if (!adminAuthenticated) return null;

  const handleMultiFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const validFiles = files.filter((f) => f.type.startsWith("image/"));
    if (validFiles.length === 0) {
      showToast("Please select valid image files", "error");
      return;
    }

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const url = reader.result;
          setImages((prev) => [
            ...prev,
            { url, alt: name.trim() || file.name.replace(/\.[^.]+$/, "") },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });

    showToast(`Added ${validFiles.length} photo(s)`);
    e.target.value = "";
  };

  const makePrimaryImage = (idx: number) => {
    setImages((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      return [picked, ...next];
    });
    showToast("Primary photo updated");
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      if (prev.length <= 1) {
        showToast("At least one product photo is required", "error");
        return prev;
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}-${prev.length}`,
        label: "",
        type: "size",
        stockStatus: "in_stock",
      },
    ]);
  };

  const updateVariant = (
    idx: number,
    patch: Partial<ProductVariant>
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, ...patch } : v))
    );
  };

  const removeVariant = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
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

    const cleanVariants = variants
      .filter((v) => v.label.trim().length > 0)
      .map((v) => ({
        ...v,
        label: v.label.trim(),
        priceOverrideTk:
          v.priceOverrideTk && v.priceOverrideTk > 0
            ? Math.round(v.priceOverrideTk)
            : undefined,
      }));

    const compareVal = compareAtPriceTk ? Number(compareAtPriceTk) : undefined;
    const moqVal = Math.max(1, Number(minOrderQty) || 1);

    const nextProduct: Product = {
      id: existing?.id ?? `prod-${Date.now()}`,
      slug:
        existing?.slug ?? `${slugify(name)}-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      categorySlug: selectedCat.slug,
      categoryName: selectedCat.name,
      seller: seller.trim() || "Verified Local Seller",
      priceTk: Math.round(numericPrice),
      compareAtPriceTk:
        compareVal && !Number.isNaN(compareVal) && compareVal > numericPrice
          ? Math.round(compareVal)
          : undefined,
      images: images.map((img, i) => ({
        url: img.url,
        alt: img.alt || `${name.trim()} photo ${i + 1}`,
      })),
      shortDescription: shortDescription.trim(),
      specs: parsedSpecs,
      variants: cleanVariants.length > 0 ? cleanVariants : undefined,
      stockStatus,
      minOrderQty: moqVal,
      bulkPriceNote: bulkPriceNote.trim() || undefined,
      warrantyNote: warrantyNote.trim() || undefined,
      searchKeywords:
        existing?.searchKeywords ?? name.toLowerCase().split(/\s+/),
      isFeatured,
      isActive,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    upsertProduct(nextProduct);
    showToast(isNew ? "Product created" : "Product updated");
    router.push("/admin/products");
  };

  return (
    <div className="mx-auto max-w-[860px] px-4 py-6 sm:px-5 lg:py-8">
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
        className="flex flex-col gap-6 rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6"
      >
        {/* Multi-Image Gallery Manager */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[14px] font-semibold text-ink-900">
                Product photos ({images.length})
              </p>
              <p className="text-[13px] text-slate-600">
                Upload multiple square 1:1 photos. The first photo is shown on
                product cards.
              </p>
            </div>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-green-600 bg-surface px-4 text-[14px] font-semibold text-green-600 hover:bg-porcelain-100">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Add photos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleMultiFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((img, idx) => (
              <div
                key={`${img.url.slice(0, 40)}-${idx}`}
                className="flex flex-col overflow-hidden rounded-[10px] border border-line-300 bg-porcelain-100"
              >
                <div className="relative aspect-square w-full">
                  <Image
                    src={img.url}
                    alt={img.alt || `Photo ${idx + 1}`}
                    fill
                    sizes="180px"
                    unoptimized={img.url.startsWith("data:")}
                    className="object-cover"
                  />
                  {idx === 0 ? (
                    <span className="absolute left-2 top-2 rounded-[6px] bg-green-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                      Main
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-1 border-t border-line-300 bg-surface p-1.5 text-[12px]">
                  {idx > 0 ? (
                    <button
                      type="button"
                      onClick={() => makePrimaryImage(idx)}
                      className="font-semibold text-green-600 hover:underline cursor-pointer"
                    >
                      Set main
                    </button>
                  ) : (
                    <span className="text-slate-600">Cover</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="flex h-7 w-7 items-center justify-center rounded-[6px] text-slate-600 hover:bg-porcelain-100 hover:text-brick-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Fields */}
        <div className="grid grid-cols-1 gap-4 border-t border-line-300 pt-5 sm:grid-cols-2">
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

        {/* Variants Editor (Size / Color with optional price & stock override) */}
        <div className="border-t border-line-300 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[14px] font-semibold text-ink-900">
                Variants (Size or Color — optional)
              </p>
              <p className="text-[13px] text-slate-600">
                Add sizes or colors with optional price and stock status per
                variant.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={addVariantRow}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add variant
            </Button>
          </div>

          {variants.length > 0 ? (
            <div className="mt-3 flex flex-col gap-2.5">
              {variants.map((v, idx) => (
                <div
                  key={v.id}
                  className="grid grid-cols-1 gap-2 rounded-[8px] border border-line-300 bg-porcelain-100 p-3 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    type="text"
                    aria-label="Variant label"
                    placeholder="e.g., 30 Liter or Cream"
                    value={v.label}
                    onChange={(e) =>
                      updateVariant(idx, { label: e.target.value })
                    }
                    className="min-h-[40px] rounded-[8px] border border-line-300 bg-surface px-3 text-[14px] text-ink-900 sm:col-span-4"
                  />
                  <select
                    aria-label="Variant type"
                    value={v.type}
                    onChange={(e) =>
                      updateVariant(idx, {
                        type: e.target.value as "size" | "color",
                      })
                    }
                    className="min-h-[40px] rounded-[8px] border border-line-300 bg-surface px-2.5 text-[13px] font-semibold text-ink-900 sm:col-span-2"
                  >
                    <option value="size">Size</option>
                    <option value="color">Color</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    aria-label="Variant price override in Tk"
                    placeholder="Price Tk"
                    value={v.priceOverrideTk ?? ""}
                    onChange={(e) =>
                      updateVariant(idx, {
                        priceOverrideTk: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                    className="min-h-[40px] rounded-[8px] border border-line-300 bg-surface px-3 text-[14px] text-ink-900 sm:col-span-2"
                  />
                  <select
                    aria-label="Variant stock status"
                    value={v.stockStatus}
                    onChange={(e) =>
                      updateVariant(idx, {
                        stockStatus: e.target.value as StockStatus,
                      })
                    }
                    className="min-h-[40px] rounded-[8px] border border-line-300 bg-surface px-2.5 text-[13px] font-semibold text-ink-900 sm:col-span-3"
                  >
                    <option value="in_stock">In stock</option>
                    <option value="few_left">Few left</option>
                    <option value="out_of_stock">Out of stock</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    aria-label="Remove variant"
                    className="flex h-[40px] w-[40px] items-center justify-center rounded-[8px] border border-line-300 bg-surface text-slate-600 hover:border-brick-600 hover:text-brick-600 cursor-pointer sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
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
