import React from "react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  children?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-line-300 bg-surface px-6 py-12 text-center">
      <h2 className="text-[22px] font-extrabold text-ink-900">{title}</h2>
      <p className="mt-2 max-w-[420px] text-[15px] text-slate-600">
        {description}
      </p>
      {children ? <div className="mt-5 w-full max-w-[520px]">{children}</div> : null}
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-5 py-2.5 text-[16px] font-semibold text-green-600 transition-colors duration-150 hover:bg-porcelain-100"
        >
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && onAction && !actionHref ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-5 py-2.5 text-[16px] font-semibold text-green-600 transition-colors duration-150 hover:bg-porcelain-100 cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
