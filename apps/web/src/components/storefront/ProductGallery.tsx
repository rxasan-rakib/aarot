"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { ProductImage } from "@/lib/types";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const safeImages =
    images.length > 0
      ? images
      : [{ url: "/images/products/ceramic-mug-set.jpg", alt: "Product photo" }];

  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIdx = Math.min(activeIdx, safeImages.length - 1);
  const current = safeImages[safeIdx] ?? safeImages[0];

  const goPrev = () =>
    setActiveIdx((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  const goNext = () =>
    setActiveIdx((i) => (i === safeImages.length - 1 ? 0 : i + 1));

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || safeImages.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Main Image */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-square w-full overflow-hidden rounded-[12px] border border-line-300 bg-porcelain-100"
      >
        <Image
          src={current.url}
          alt={current.alt}
          fill
          priority
          unoptimized={current.url.startsWith("data:")}
          sizes="(max-width: 1023px) 94vw, 48vw"
          className="object-cover"
        />

        {safeImages.length > 1 ? (
          <span className="absolute bottom-3 left-3 rounded-[8px] border border-line-300 bg-surface/95 px-2.5 py-1 text-[12px] font-semibold text-ink-900 tabular-nums">
            {safeIdx + 1} / {safeImages.length}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom product photo"
          className="absolute bottom-3 right-3 flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-line-300 bg-surface/95 text-ink-900 hover:border-green-600 cursor-pointer"
        >
          <ZoomIn className="h-5 w-5" aria-hidden="true" />
        </button>

        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-2.5 top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 items-center justify-center rounded-[8px] border border-line-300 bg-surface/95 text-ink-900 hover:border-green-600 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-2.5 top-1/2 flex h-[44px] w-[44px] -translate-y-1/2 items-center justify-center rounded-[8px] border border-line-300 bg-surface/95 text-ink-900 hover:border-green-600 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {/* Multiple Small Thumbnail Images Directly Below Main Photo */}
      <div
        className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar"
        role="tablist"
        aria-label="Product gallery thumbnails"
      >
        {safeImages.map((img, idx) => {
          const isSelected = idx === safeIdx;
          return (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`View photo ${idx + 1} of ${safeImages.length}`}
              onClick={() => setActiveIdx(idx)}
              className={[
                "relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[8px] bg-porcelain-100 transition-colors duration-150 cursor-pointer sm:h-[80px] sm:w-[80px]",
                isSelected
                  ? "border-2 border-green-600"
                  : "border border-line-300 opacity-80 hover:border-green-600 hover:opacity-100",
              ].join(" ")}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                unoptimized={img.url.startsWith("data:")}
                sizes="80px"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product photo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/85 p-4 animate-fade-in"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoomed photo"
            className="fixed right-4 top-4 flex h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-line-300 bg-surface text-ink-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <div
            className="relative aspect-square w-full max-w-[760px] overflow-hidden rounded-[12px] border border-line-300 bg-porcelain-100"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={current.url}
              alt={current.alt}
              fill
              unoptimized={current.url.startsWith("data:")}
              sizes="95vw"
              className="object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
