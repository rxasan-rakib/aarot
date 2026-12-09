"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, ShoppingBag } from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { getCartCount, useCartStore } from "@/stores/cartStore";
import { useMounted } from "@/lib/useMounted";

function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.356.615 4.655 1.784 6.682L2.56 29.44l6.935-1.82a13.28 13.28 0 0 0 6.509 1.717h.006c7.36 0 13.324-5.973 13.324-13.333 0-3.562-1.387-6.912-3.904-9.43a13.246 13.246 0 0 0-9.426-3.907Zm0 24.419h-.005a11.05 11.05 0 0 1-5.636-1.543l-.404-.24-4.115 1.08 1.098-4.012-.263-.419a11.036 11.036 0 0 1-1.693-5.875c0-6.098 4.962-11.06 11.064-11.06 2.954 0 5.73 1.152 7.819 3.242a10.99 10.99 0 0 1 3.237 7.823c-.002 6.099-4.964 11.004-11.062 11.004Zm6.065-8.284c-.332-.166-1.968-.971-2.273-1.082-.305-.11-.527-.166-.749.166-.222.333-.86 1.082-1.054 1.304-.194.222-.388.25-.72.083-.332-.166-1.404-.518-2.675-1.651-.989-.882-1.656-1.971-1.85-2.304-.194-.332-.02-.512.146-.677.15-.149.333-.388.499-.582.166-.194.222-.333.333-.555.11-.222.055-.416-.028-.582-.083-.166-.749-1.803-1.026-2.469-.27-.649-.545-.561-.749-.571l-.638-.011c-.222 0-.582.083-.887.416-.305.332-1.165 1.138-1.165 2.774s1.193 3.218 1.36 3.44c.166.222 2.348 3.585 5.688 5.027.795.343 1.415.548 1.899.701.798.254 1.524.218 2.098.132.64-.096 1.968-.805 2.246-1.582.277-.777.277-1.442.194-1.581-.083-.139-.305-.222-.637-.388Z" />
    </svg>
  );
}

export function FloatingActions() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const mounted = useMounted();

  const count = mounted ? getCartCount(items) : 0;

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-30 flex flex-col items-center gap-2.5 sm:bottom-5 sm:right-5"
      aria-label="Quick actions"
    >
      {showScrollTop ? (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Back to top"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-line-300 bg-surface text-green-600 transition-colors duration-150 hover:border-green-600 hover:bg-porcelain-100 animate-fade-in cursor-pointer"
        >
          <ArrowUp className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : null}

      {/* Mobile: Floating Cart Button (Replaces WhatsApp & Mobile Navbar Cart) */}
      <button
        type="button"
        onClick={openDrawer}
        aria-label={`Open shopping cart with ${count} items`}
        title="Open cart"
        className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full border border-green-600 bg-green-600 text-white transition-colors duration-150 hover:brightness-95 cursor-pointer md:hidden"
      >
        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
        <span
          className="absolute -right-1 -top-1 inline-flex min-w-[20px] items-center justify-center rounded-full border border-green-600 bg-surface px-1 py-0.5 text-[11px] font-extrabold leading-none text-green-600 tabular-nums"
          aria-live="polite"
        >
          {count}
        </span>
      </button>

      {/* Desktop: WhatsApp Quick Chat Button */}
      <a
        href={`https://wa.me/${SITE_CONFIG.ownerWhatsApp}?text=${encodeURIComponent(
          `Hello ${SITE_CONFIG.name}, I have a question about a product.`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with owner on WhatsApp"
        title="Chat on WhatsApp"
        className="hidden h-[50px] w-[50px] items-center justify-center rounded-full border border-green-600 bg-green-600 text-white transition-colors duration-150 hover:brightness-95 md:flex"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </div>
  );
}
