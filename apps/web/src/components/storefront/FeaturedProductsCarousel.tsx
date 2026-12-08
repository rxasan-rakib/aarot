"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

function getVisibleCards(): number {
  if (typeof window === "undefined") return 5;
  if (window.innerWidth >= 1024) return 5;
  if (window.innerWidth >= 640) return 3;
  return 2;
}

export function FeaturedProductsCarousel({
  products,
}: {
  products: Product[];
}) {
  const [visibleCount, setVisibleCount] = useState(5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragPx, setDragPx] = useState(0);
  const [dragging, setDragging] = useState(false);

  const startXRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  useEffect(() => {
    const syncVisible = () => setVisibleCount(getVisibleCards());
    syncVisible();
    window.addEventListener("resize", syncVisible);
    return () => window.removeEventListener("resize", syncVisible);
  }, []);

  const maxIndex = Math.max(0, products.length - visibleCount);
  const safeIndex = Math.min(activeIndex, maxIndex);

  // Auto-scroll strictly 1 product card at a time
  useEffect(() => {
    if (paused || dragging || maxIndex <= 0) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused, dragging, maxIndex]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button")) return;
    startXRef.current = e.clientX;
    draggedRef.current = false;
    setDragging(true);
    setDragPx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > 8) draggedRef.current = true;
    setDragPx(delta);
  };

  const finishDrag = () => {
    if (!dragging) return;
    if (dragPx < -40) {
      setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    } else if (dragPx > 40) {
      setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
    }
    startXRef.current = null;
    setDragging(false);
    setDragPx(0);
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      draggedRef.current = false;
    }
  };

  const stepPercent = 100 / visibleCount;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        finishDrag();
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClickCapture={handleClickCapture}
      className={[
        "-mx-1.5 overflow-hidden select-none touch-pan-y",
        dragging ? "cursor-grabbing" : "cursor-grab",
      ].join(" ")}
    >
      <div
        className={[
          "flex",
          dragging ? "" : "transition-transform duration-300 ease-out",
        ].join(" ")}
        style={{
          transform: `translate3d(calc(-${safeIndex * stepPercent}% + ${dragPx}px), 0, 0)`,
        }}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-1/2 shrink-0 px-1.5 sm:w-1/3 lg:w-1/5"
          >
            <ProductCard product={product} compact />
          </div>
        ))}
      </div>
    </div>
  );
}
