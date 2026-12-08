import React from "react";

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-[12px] border border-line-300 bg-surface">
      <div className="aspect-square w-full bg-porcelain-100 animate-skeleton" />
      <div className="flex flex-col gap-2 p-3">
        <div className="h-4 w-4/5 rounded bg-porcelain-100 animate-skeleton" />
        <div className="h-4 w-3/5 rounded bg-porcelain-100 animate-skeleton" />
        <div className="mt-1 flex items-center justify-between">
          <div className="h-5 w-20 rounded bg-porcelain-100 animate-skeleton" />
          <div className="h-5 w-16 rounded bg-porcelain-100 animate-skeleton" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
