"use client";

import { create } from "zustand";

export interface ToastMessage {
  id: string;
  text: string;
  tone: "default" | "error";
}

interface ToastState {
  toasts: ToastMessage[];
  showToast: (text: string, tone?: "default" | "error") => void;
  dismissToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  showToast: (text, tone = "default") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-2), { id, text, tone }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3000);
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
