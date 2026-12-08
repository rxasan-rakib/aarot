"use client";

import React from "react";
import { X } from "lucide-react";
import { useToastStore } from "@/stores/toastStore";

export function ToastContainer() {
  const { toasts, dismissToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 z-[60] flex flex-col items-center gap-2 pointer-events-none sm:left-auto sm:right-6 sm:items-end"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.tone === "error" ? "alert" : "status"}
          className={[
            "pointer-events-auto flex w-full max-w-[360px] items-center justify-between gap-3 rounded-[8px] border px-4 py-3 text-[14px] font-semibold animate-toast-in",
            toast.tone === "error"
              ? "border-brick-600 bg-brick-600 text-white"
              : "border-ink-900 bg-ink-900 text-white",
          ].join(" ")}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-white/90 hover:bg-white/15 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
