"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDataStore } from "@/stores/appDataStore";
import { SITE_CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const { adminAuthenticated, loginAdmin } = useAppDataStore();

  const [email, setEmail] = useState("admin@aarot.com");
  const [password, setPassword] = useState("aarot2026");
  const [error, setError] = useState("");

  useEffect(() => {
    if (adminAuthenticated) {
      router.replace("/admin/orders");
    }
  }, [adminAuthenticated, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(email, password);
    if (!ok) {
      setError("Invalid email or password.");
      return;
    }
    setError("");
    router.push("/admin/orders");
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] rounded-[12px] border border-line-300 bg-surface p-6 sm:p-8">
        <p className="font-display text-[24px] font-extrabold text-green-600">
          <span>{SITE_CONFIG.name.toLowerCase()}</span>
          <span className="text-marigold-400" aria-hidden="true">
            .
          </span>{" "}
          admin
        </p>
        <h1 className="mt-2 text-[24px] text-ink-900">Owner sign in</h1>
        <p className="mt-1 text-[14px] text-slate-600">
          Manage products, stock status, and daily wholesale orders.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-brick-600 bg-porcelain-100 p-3 text-[13px] font-semibold text-brick-600"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <Input
            id="admin-email"
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="admin-password"
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" variant="primary" fullWidth>
            Sign in to Admin
          </Button>
        </form>

        <p className="mt-4 rounded-[8px] border border-line-300 bg-porcelain-100 p-3 text-[12px] text-slate-600">
          Demo credentials pre-filled: <strong className="text-ink-900">admin@aarot.com</strong> /{" "}
          <strong className="text-ink-900">aarot2026</strong>
        </p>

        <Link
          href="/"
          className="mt-4 block text-center text-[14px] font-semibold text-green-600 hover:underline"
        >
          ← Back to Storefront
        </Link>
      </div>
    </div>
  );
}
