"use client";

import React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger-outline";
export type ButtonSize = "md" | "sm";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-marigold-400 text-ink-900 border border-marigold-400 hover:brightness-95 active:brightness-90",
  secondary:
    "bg-surface text-green-600 border border-green-600 hover:bg-porcelain-100 active:bg-line-300/40",
  ghost:
    "bg-transparent text-ink-900 border border-transparent hover:bg-porcelain-100",
  "danger-outline":
    "bg-surface text-brick-600 border border-brick-600 hover:bg-porcelain-100",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-5 py-2.5 text-[16px]",
  sm: "min-h-[44px] px-3.5 py-2 text-[14px]",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      isLoading = false,
      disabled,
      className = "",
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={[
          "inline-flex items-center justify-center gap-2 rounded-[8px] font-semibold leading-none transition-colors duration-150 select-none cursor-pointer",
          sizeClasses[size],
          isDisabled
            ? "bg-porcelain-100 text-slate-600 border border-line-300 cursor-not-allowed"
            : variantClasses[variant],
          fullWidth ? "w-full" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {isLoading ? (
          <>
            <span
              className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
              aria-hidden="true"
            />
            <span>Processing...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
