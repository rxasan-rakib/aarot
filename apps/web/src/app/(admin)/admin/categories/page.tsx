"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { useAppDataStore } from "@/stores/appDataStore";
import { useToastStore } from "@/stores/toastStore";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import type { Category } from "@/lib/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminCategoriesPage() {
  const router = useRouter();
  const adminAuthenticated = useAppDataStore((s) => s.adminAuthenticated);
  const categories = useAppDataStore((s) => s.categories);
  const products = useAppDataStore((s) => s.products);
  const upsertCategory = useAppDataStore((s) => s.upsertCategory);
  const deleteCategory = useAppDataStore((s) => s.deleteCategory);
  const showToast = useToastStore((s) => s.showToast);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("/images/products/ceramic-mug-set.jpg");

  useEffect(() => {
    if (!adminAuthenticated) router.replace("/admin/login");
  }, [adminAuthenticated, router]);

  if (!adminAuthenticated) return null;

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("/images/products/ceramic-mug-set.jpg");
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast("Enter a category name", "error");
      return;
    }

    const existing = editingId
      ? categories.find((c) => c.id === editingId)
      : undefined;

    upsertCategory({
      id: existing?.id ?? `cat-${Date.now()}`,
      slug: existing?.slug ?? slugify(name),
      name: name.trim(),
      description:
        description.trim() ||
        `Wholesale ${name.trim().toLowerCase()} with clear Tk pricing.`,
      image,
      sortOrder: existing?.sortOrder ?? categories.length + 1,
    });

    showToast(existing ? "Category updated" : "Category added");
    resetForm();
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-5 lg:px-6">
      <div className="mb-5">
        <h1 className="text-[26px] text-ink-900 sm:text-[32px]">
          Categories ({categories.length})
        </h1>
        <p className="text-[14px] text-slate-600">
          Add or organize your wholesale catalog categories without a developer.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSave}
          className="h-fit rounded-[12px] border border-line-300 bg-surface p-5 lg:col-span-5"
        >
          <h2 className="text-[18px] text-ink-900">
            {editingId ? "Edit category" : "Add new category"}
          </h2>

          <div className="mt-4 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[8px] border border-line-300 bg-porcelain-100">
                <Image
                  src={image}
                  alt={name || "Category photo"}
                  fill
                  sizes="64px"
                  unoptimized={image.startsWith("data:")}
                  className="object-cover"
                />
              </div>
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-green-600 bg-surface px-3.5 text-[13px] font-semibold text-green-600 hover:bg-porcelain-100">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload tile photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="sr-only"
                />
              </label>
            </div>

            <Input
              id="cat-name"
              label="Category name"
              required
              placeholder="e.g., Blenders & Grinders"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Textarea
              id="cat-desc"
              label="Short SEO description"
              placeholder="One-line summary shown at the top of the category page"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex gap-2">
              <Button type="submit" variant="primary" fullWidth>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {editingId ? "Save category" : "Add category"}
              </Button>
              {editingId ? (
                <Button variant="secondary" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </div>
        </form>

        {/* List */}
        <div className="overflow-hidden rounded-[12px] border border-line-300 bg-surface lg:col-span-7">
          <ul className="divide-y divide-line-300">
            {categories.map((cat) => {
              const count = products.filter(
                (p) => p.categorySlug === cat.slug
              ).length;
              return (
                <li
                  key={cat.id}
                  className="flex items-center justify-between gap-3 p-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[8px] border border-line-300 bg-porcelain-100">
                      <Image
                        src={cat.image}
                        alt={cat.name}
                        fill
                        sizes="48px"
                        unoptimized={cat.image.startsWith("data:")}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-ink-900">
                        {cat.name}
                      </p>
                      <p className="text-[12px] text-slate-600">
                        /{cat.slug} · {count} {count === 1 ? "product" : "products"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(cat)}
                    >
                      Edit
                    </Button>
                    <button
                      type="button"
                      onClick={() => {
                        if (count > 0) {
                          showToast(
                            "Reassign products before deleting this category",
                            "error"
                          );
                          return;
                        }
                        deleteCategory(cat.id);
                        showToast(`Removed "${cat.name}"`);
                      }}
                      aria-label={`Delete ${cat.name}`}
                      className="flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-line-300 text-slate-600 hover:border-brick-600 hover:text-brick-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
