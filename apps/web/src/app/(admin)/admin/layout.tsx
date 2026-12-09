"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderTree,
  LogOut,
  Package,
  ShoppingBag,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import { useAppDataStore } from "@/stores/appDataStore";
import { ToastContainer } from "@/components/ui/Toast";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminAuthenticated, logoutAdmin } = useAppDataStore();

  const isLoginPage = pathname === "/admin/login";

  return (
    <div className="flex min-h-dvh flex-col bg-porcelain-100">
      {!isLoginPage && adminAuthenticated ? (
        <header className="sticky top-0 z-30 border-b border-green-600 bg-green-600 text-white">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-5 lg:px-6">
            <div className="flex items-center gap-4">
              <Link
                href="/admin/orders"
                className="font-display text-[20px] font-extrabold text-white"
              >
                <span>{SITE_CONFIG.name.toLowerCase()}</span>
                <span className="text-marigold-400" aria-hidden="true">
                  .
                </span>{" "}
                <span className="font-sans text-[13px] font-semibold text-white/85">
                  Admin
                </span>
              </Link>

              <nav aria-label="Admin sections" className="flex items-center gap-1">
                <Link
                  href="/admin/orders"
                  className={[
                    "inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold",
                    pathname.startsWith("/admin/orders")
                      ? "bg-white text-green-600"
                      : "text-white hover:bg-white/10",
                  ].join(" ")}
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Orders
                </Link>
                <Link
                  href="/admin/products"
                  className={[
                    "inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold",
                    pathname.startsWith("/admin/products")
                      ? "bg-white text-green-600"
                      : "text-white hover:bg-white/10",
                  ].join(" ")}
                >
                  <Package className="h-4 w-4" aria-hidden="true" />
                  Products
                </Link>
                <Link
                  href="/admin/categories"
                  className={[
                    "inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] px-3 text-[14px] font-semibold",
                    pathname.startsWith("/admin/categories")
                      ? "bg-white text-green-600"
                      : "text-white hover:bg-white/10",
                  ].join(" ")}
                >
                  <FolderTree className="h-4 w-4" aria-hidden="true" />
                  Categories
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-white/25 px-3 text-[13px] font-semibold text-white hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Storefront
              </Link>
              <button
                type="button"
                onClick={() => {
                  logoutAdmin();
                  router.push("/admin/login");
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        </header>
      ) : null}

      <main className="flex-1">{children}</main>
      <ToastContainer />
    </div>
  );
}
