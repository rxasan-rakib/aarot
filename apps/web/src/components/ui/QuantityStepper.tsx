"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  label?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  disabled = false,
  label = "Quantity",
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;

  return (
    <div
      className="inline-flex items-center rounded-[8px] border border-line-300 bg-surface"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => canDecrement && onChange(value - 1)}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        className="flex h-[44px] w-[44px] items-center justify-center rounded-l-[8px] text-ink-900 transition-colors duration-150 hover:bg-porcelain-100 disabled:cursor-not-allowed disabled:text-slate-600/50 cursor-pointer"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className="min-w-[40px] px-2 text-center text-[16px] font-semibold text-ink-900 tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => canIncrement && onChange(value + 1)}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        className="flex h-[44px] w-[44px] items-center justify-center rounded-r-[8px] text-ink-900 transition-colors duration-150 hover:bg-porcelain-100 disabled:cursor-not-allowed disabled:text-slate-600/50 cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
