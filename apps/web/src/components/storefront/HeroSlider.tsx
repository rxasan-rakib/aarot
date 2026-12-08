"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface BannerSlide {
  id: string;
  src: string;
  alt: string;
  href: string;
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: "wholesale-home",
    src: "/images/banners/hero-banner-1.jpg",
    alt: "Aarot Wholesale Kitchen and Home — Crockery, Mugs, Cookware and Appliances",
    href: "/category/all",
  },
  {
    id: "cookware-tools",
    src: "/images/banners/hero-banner-2.jpg",
    alt: "Aarot Cookware and Kitchen Tools — Starts at Tk 780, Gas and Induction Ready",
    href: "/category/cookware",
  },
];

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  const total = BANNER_SLIDES.length;

  useEffect(() => {
    if (paused || isDragging) return;
    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i === total - 1 ? 0 : i + 1));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, isDragging, total]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    startXRef.current = e.clientX;
    draggedRef.current = false;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > 8) {
      draggedRef.current = true;
    }
    setDragOffsetPx(delta);
  };

  const finishDrag = () => {
    if (!isDragging) return;
    if (dragOffsetPx < -45) {
      setActiveIndex((i) => (i === total - 1 ? 0 : i + 1));
    } else if (dragOffsetPx > 45) {
      setActiveIndex((i) => (i === 0 ? total - 1 : i - 1));
    }
    startXRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (draggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      draggedRef.current = false;
    }
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        finishDrag();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onClickCapture={handleClickCapture}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured wholesale banners"
      className={[
        "relative aspect-[16/9] w-full overflow-hidden rounded-[12px] border border-line-300 bg-porcelain-100 select-none touch-pan-y lg:col-span-8 lg:aspect-auto lg:h-[410px]",
        isDragging ? "cursor-grabbing" : "cursor-grab",
      ].join(" ")}
    >
      <div
        className={[
          "flex h-full w-full",
          isDragging ? "" : "transition-transform duration-200 ease-out",
        ].join(" ")}
        style={{
          transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
        }}
      >
        {BANNER_SLIDES.map((slide, idx) => (
          <Link
            key={slide.id}
            href={slide.href}
            draggable={false}
            className="relative h-full w-full shrink-0"
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={idx === 0}
              draggable={false}
              sizes="(max-width: 1023px) 96vw, 66vw"
              className="object-cover pointer-events-none"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
