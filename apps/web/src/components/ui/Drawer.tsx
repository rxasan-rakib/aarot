"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  headerContent?: React.ReactNode;
  side?: "right" | "left";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  headerContent,
  side = "right",
  children,
  footer,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isLeft = side === "left";

  return (
    <div
      className={[
        "fixed inset-0 z-50 flex",
        isLeft ? "justify-start" : "justify-end",
      ].join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-ink-900/45 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={[
          "relative z-10 flex h-full w-full max-w-[340px] flex-col bg-surface sm:max-w-[400px]",
          isLeft
            ? "border-r border-line-300 animate-slide-left"
            : "border-l border-line-300 animate-slide-right",
        ].join(" ")}
      >
        <div className="flex items-center justify-between border-b border-line-300 px-4 py-3">
          {headerContent ? (
            headerContent
          ) : (
            <h2 className="text-[20px] font-extrabold text-ink-900">{title}</h2>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-[8px] text-ink-900 hover:bg-porcelain-100 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>

        {footer ? (
          <div className="border-t border-line-300 bg-surface px-4 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
