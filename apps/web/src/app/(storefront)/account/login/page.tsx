"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function CustomerLoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const hydrated = useAuthStore((s) => s.hydrated);
  const currentUser = useCurrentUser();
  const showToast = useToastStore((s) => s.showToast);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace("/account");
    }
  }, [hydrated, currentUser, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Enter your mobile number (or email) and password.");
      return;
    }

    const result = login(identifier, password);
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }

    setError("");
    showToast("Signed in to your account");
    router.push("/account");
  };

  return (
    <div className="mx-auto max-w-[480px] px-4 py-6 sm:px-5 lg:py-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Sign In" },
        ]}
      />

      <div className="rounded-[12px] border border-line-300 bg-surface p-6 sm:p-8">
        {/* Clean Mode Switcher: Sign In / Sign Up */}
        <div className="mb-6 grid grid-cols-2 rounded-[8px] border border-line-300 bg-porcelain-100 p-1 text-[14px] font-semibold">
          <span className="flex min-h-[40px] items-center justify-center rounded-[6px] bg-green-600 text-white">
            Sign In
          </span>
          <Link
            href="/account/signup"
            className="flex min-h-[40px] items-center justify-center rounded-[6px] text-slate-600 transition-colors duration-150 hover:text-green-600"
          >
            Sign Up
          </Link>
        </div>

        <h1 className="text-[26px] text-ink-900 sm:text-[30px]">
          Welcome back
        </h1>
        <p className="mt-1.5 text-[14px] text-slate-600">
          Sign in to view your saved delivery address and past wholesale orders.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-brick-600 bg-porcelain-100 p-3 text-[13px] font-semibold text-brick-600"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
          <Input
            id="login-identifier"
            label="Mobile number or email"
            required
            autoComplete="username"
            placeholder="017XXXXXXXX or you@example.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-password"
              className="text-[14px] font-semibold text-ink-900"
            >
              Password
              <span className="ml-0.5 text-brick-600" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-line-300 bg-surface pl-3.5 pr-12 text-[16px] text-ink-900 placeholder:text-slate-600/80 focus:border-green-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 flex h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-[6px] text-slate-600 hover:bg-porcelain-100 hover:text-ink-900 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" fullWidth className="mt-1">
            Sign In
          </Button>
        </form>

        <div className="mt-4 rounded-[8px] border border-line-300 bg-porcelain-100 p-3 text-[12px] text-slate-600">
          Demo customer account:{" "}
          <button
            type="button"
            onClick={() => {
              setIdentifier("01712345678");
              setPassword("demo1234");
              setError("");
            }}
            className="font-semibold text-green-600 hover:underline cursor-pointer"
          >
            01712345678 / demo1234
          </button>
        </div>

        <p className="mt-5 text-center text-[14px] text-slate-600">
          New to Aarot?{" "}
          <Link
            href="/account/signup"
            className="font-semibold text-green-600 hover:underline"
          >
            Create an account
          </Link>
        </p>

        <p className="mt-2 text-center text-[12px] text-slate-600">
          You can also place orders anytime without an account via guest
          checkout.
        </p>
      </div>
    </div>
  );
}
