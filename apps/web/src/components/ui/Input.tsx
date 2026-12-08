"use client";

import React from "react";

interface BaseFieldProps {
  label: string;
  id: string;
  error?: string;
  helperText?: string;
  required?: boolean;
}

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "id">,
    BaseFieldProps {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, error, helperText, required, className = "", ...props }, ref) => {
    const errorId = error ? `${id}-error` : undefined;
    const helperId = helperText ? `${id}-helper` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className="text-[14px] font-semibold text-ink-900"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-brick-600" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [errorId, helperId].filter(Boolean).join(" ") || undefined
          }
          className={[
            "min-h-[44px] w-full rounded-[8px] border bg-surface px-3.5 py-2.5 text-[16px] text-ink-900 placeholder:text-slate-600/80 transition-colors duration-150",
            error
              ? "border-brick-600 focus:border-brick-600"
              : "border-line-300 focus:border-green-600",
            className,
          ].join(" ")}
          {...props}
        />
        {helperText && !error ? (
          <p id={helperId} className="text-[13px] text-slate-600">
            {helperText}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" className="text-[13px] text-brick-600">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id">,
    BaseFieldProps {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, id, error, helperText, required, className = "", ...props }, ref) => {
    const errorId = error ? `${id}-error` : undefined;
    const helperId = helperText ? `${id}-helper` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className="text-[14px] font-semibold text-ink-900"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-brick-600" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        <textarea
          ref={ref}
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [errorId, helperId].filter(Boolean).join(" ") || undefined
          }
          className={[
            "min-h-[88px] w-full rounded-[8px] border bg-surface px-3.5 py-2.5 text-[16px] text-ink-900 placeholder:text-slate-600/80 transition-colors duration-150",
            error
              ? "border-brick-600 focus:border-brick-600"
              : "border-line-300 focus:border-green-600",
            className,
          ].join(" ")}
          {...props}
        />
        {helperText && !error ? (
          <p id={helperId} className="text-[13px] text-slate-600">
            {helperText}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" className="text-[13px] text-brick-600">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id">,
    BaseFieldProps {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, id, error, helperText, required, className = "", children, ...props },
    ref
  ) => {
    const errorId = error ? `${id}-error` : undefined;
    const helperId = helperText ? `${id}-helper` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={id}
          className="text-[14px] font-semibold text-ink-900"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-brick-600" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [errorId, helperId].filter(Boolean).join(" ") || undefined
          }
          className={[
            "min-h-[44px] w-full rounded-[8px] border bg-surface px-3.5 py-2.5 text-[16px] text-ink-900 transition-colors duration-150",
            error
              ? "border-brick-600 focus:border-brick-600"
              : "border-line-300 focus:border-green-600",
            className,
          ].join(" ")}
          {...props}
        >
          {children}
        </select>
        {helperText && !error ? (
          <p id={helperId} className="text-[13px] text-slate-600">
            {helperText}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" className="text-[13px] text-brick-600">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";
