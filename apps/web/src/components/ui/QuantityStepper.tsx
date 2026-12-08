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
  size?: "md" | "sm";
}

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  disabled = false,
  label = "Quantity",
  size = "md",
}: QuantityStepperProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;

  const isSmall = size === "sm";

  return (
    <div
      className="inline-flex items-center divide-x divide-line-300 rounded-[8px] border border-line-300 bg-surface"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => canDecrement && onChange(value - 1)}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        className={[
          "flex items-center justify-center rounded-l-[7px] text-ink-900 transition-colors duration-150 hover:bg-porcelain-100 disabled:cursor-not-allowed disabled:text-slate-600/50 cursor-pointer",
          isSmall ? "h-[32px] w-[32px]" : "h-[44px] w-[44px]",
        ].join(" ")}
      >
        <Minus
          className={isSmall ? "h-3.5 w-3.5" : "h-4 w-4"}
          aria-hidden="true"
        />
      </button>
      <span
        className={[
          "text-center font-semibold text-ink-900 tabular-nums",
          isSmall
            ? "min-w-[30px] px-1.5 text-[14px]"
            : "min-w-[40px] px-2 text-[16px]",
        ].join(" ")}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => canIncrement && onChange(value + 1)}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        className={[
          "flex items-center justify-center rounded-r-[7px] text-ink-900 transition-colors duration-150 hover:bg-porcelain-100 disabled:cursor-not-allowed disabled:text-slate-600/50 cursor-pointer",
          isSmall ? "h-[32px] w-[32px]" : "h-[44px] w-[44px]",
        ].join(" ")}
      >
        <Plus
          className={isSmall ? "h-3.5 w-3.5" : "h-4 w-4"}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
