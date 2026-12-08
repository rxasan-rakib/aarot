"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useToastStore } from "@/stores/toastStore";
import { SITE_CONFIG } from "@/lib/config";
import { bdPhoneSchema } from "@/lib/validation";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name.").max(80),
    phone: bdPhoneSchema,
    email: z
      .string()
      .trim()
      .optional()
      .refine(
        (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        "Enter a valid email address (or leave blank)."
      ),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string(),
    defaultAreaId: z.string().min(1),
    defaultAddress: z.string().trim().max(250).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type SignUpErrors = Partial<
  Record<
    "name" | "phone" | "email" | "password" | "confirmPassword" | "defaultAddress",
    string
  >
>;

export default function CustomerSignUpPage() {
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);
  const hydrated = useAuthStore((s) => s.hydrated);
  const currentUser = useCurrentUser();
  const showToast = useToastStore((s) => s.showToast);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [defaultAreaId, setDefaultAreaId] = useState<string>(
    SITE_CONFIG.deliveryAreas[0].id
  );
  const [defaultAddress, setDefaultAddress] = useState("");
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace("/account");
    }
  }, [hydrated, currentUser, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const parsed = signUpSchema.safeParse({
      name,
      phone,
      email,
      password,
      confirmPassword,
      defaultAreaId,
      defaultAddress,
    });

    if (!parsed.success) {
      const next: SignUpErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof SignUpErrors;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    const result = signUp({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      password: parsed.data.password,
      defaultAreaId: parsed.data.defaultAreaId,
      defaultAddress: parsed.data.defaultAddress || undefined,
    });

    if (!result.ok) {
      setFormError(result.error || "Could not create account.");
      return;
    }

    showToast("Account created — welcome to Aarot");
    router.push("/account");
  };

  return (
    <div className="mx-auto max-w-[520px] px-4 py-6 sm:px-5 lg:py-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Sign Up" },
        ]}
      />

      <div className="rounded-[12px] border border-line-300 bg-surface p-6 sm:p-8">
        {/* Clean Mode Switcher: Sign In / Sign Up */}
        <div className="mb-6 grid grid-cols-2 rounded-[8px] border border-line-300 bg-porcelain-100 p-1 text-[14px] font-semibold">
          <Link
            href="/account/login"
            className="flex min-h-[40px] items-center justify-center rounded-[6px] text-slate-600 transition-colors duration-150 hover:text-green-600"
          >
            Sign In
          </Link>
          <span className="flex min-h-[40px] items-center justify-center rounded-[6px] bg-green-600 text-white">
            Sign Up
          </span>
        </div>

        <h1 className="text-[26px] text-ink-900 sm:text-[30px]">
          Create your account
        </h1>
        <p className="mt-1.5 text-[14px] text-slate-600">
          Save your mobile number and delivery address for faster repeat
          ordering.
        </p>

        {formError ? (
          <div
            role="alert"
            className="mt-4 rounded-[8px] border border-brick-600 bg-porcelain-100 p-3 text-[13px] font-semibold text-brick-600"
          >
            {formError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
          <Input
            id="signup-name"
            label="Full name"
            required
            autoComplete="name"
            placeholder="e.g., Tanvir Ahmed"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />

          <Input
            id="signup-phone"
            label="Bangladesh mobile number"
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="017XXXXXXXX"
            helperText="11 digits starting with 01."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={errors.phone}
          />

          <Input
            id="signup-email"
            label="Email address (optional)"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="signup-password"
              label="Password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <Input
              id="signup-confirm-password"
              label="Confirm password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <Select
            id="signup-area"
            label="Default delivery area"
            value={defaultAreaId}
            onChange={(e) => setDefaultAreaId(e.target.value)}
          >
            {SITE_CONFIG.deliveryAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.label}
              </option>
            ))}
          </Select>

          <Textarea
            id="signup-address"
            label="Saved delivery address (optional)"
            placeholder="House, road, flat, area, and landmark"
            value={defaultAddress}
            onChange={(e) => setDefaultAddress(e.target.value)}
            error={errors.defaultAddress}
          />

          <Button type="submit" variant="primary" fullWidth className="mt-1">
            Create Account
          </Button>
        </form>

        <p className="mt-5 text-center text-[14px] text-slate-600">
          Already have an account?{" "}
          <Link
            href="/account/login"
            className="font-semibold text-green-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
