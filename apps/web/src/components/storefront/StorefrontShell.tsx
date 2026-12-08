"use client";

import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { FloatingActions } from "./FloatingActions";
import { FacebookPixel } from "./FacebookPixel";
import { ToastContainer } from "@/components/ui/Toast";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FacebookPixel />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-[8px] focus:bg-marigold-400 focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-900"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingActions />
      <CartDrawer />
      <ToastContainer />
    </>
  );
}
