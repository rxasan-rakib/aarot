"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, Package, User } from "lucide-react";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useAppDataStore } from "@/stores/appDataStore";
import { useToastStore } from "@/stores/toastStore";
import { useMounted } from "@/lib/useMounted";
import { SITE_CONFIG } from "@/lib/config";
import { normalizeBdPhone } from "@/lib/validation";
import { formatShortDate, formatTk } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { OrderStatusBadge } from "@/components/ui/Badge";

export default function CustomerProfilePage() {
  const router = useRouter();
  const hydrated = useMounted();
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logout = useAuthStore((s) => s.logout);
  const currentUser = useCurrentUser();
  const orders = useAppDataStore((s) => s.orders);
  const showToast = useToastStore((s) => s.showToast);

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/account/login");
    }
  }, [hydrated, currentUser, router]);

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    const clean = normalizeBdPhone(currentUser.phone);
    return orders.filter((o) => normalizeBdPhone(o.phone) === clean);
  }, [orders, currentUser]);

  if (!hydrated || !currentUser) {
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-8 sm:px-5 lg:px-6">
        <div className="h-56 rounded-[12px] border border-line-300 bg-surface animate-skeleton" />
      </div>
    );
  }

  return (
    <ProfileDashboard
      key={currentUser.id}
      user={currentUser}
      orders={myOrders}
      onSave={(data) => {
        updateProfile(data);
        showToast("Profile and saved address updated");
      }}
      onLogout={() => {
        logout();
        showToast("Signed out");
        router.push("/");
      }}
    />
  );
}

function ProfileDashboard({
  user,
  orders,
  onSave,
  onLogout,
}: {
  user: NonNullable<ReturnType<typeof useCurrentUser>>;
  orders: ReturnType<typeof useAppDataStore.getState>["orders"];
  onSave: (data: {
    name: string;
    email?: string;
    defaultAreaId: string;
    defaultAddress?: string;
  }) => void;
  onLogout: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [defaultAreaId, setDefaultAreaId] = useState(user.defaultAreaId);
  const [defaultAddress, setDefaultAddress] = useState(user.defaultAddress ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    onSave({ name, email, defaultAreaId, defaultAddress });
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "My Profile" },
        ]}
      />

      {/* Profile Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-green-600 bg-porcelain-100 text-green-600">
            <User className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-[24px] leading-tight text-ink-900 sm:text-[28px]">
              {user.name}
            </h1>
            <p className="text-[14px] text-slate-600">
              {user.phone}
              {user.email ? ` · ${user.email}` : ""}
            </p>
          </div>
        </div>

        <Button variant="secondary" size="sm" onClick={onLogout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Saved Profile & Delivery Address */}
        <section className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-line-300 pb-3">
            <MapPin className="h-4 w-4 text-green-600" aria-hidden="true" />
            <h2 className="text-[20px] text-ink-900">Saved delivery details</h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <Input
              id="profile-name"
              label="Full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              id="profile-phone"
              label="Mobile number"
              value={user.phone}
              disabled
              helperText="Used to match your orders automatically."
            />
            <Input
              id="profile-email"
              label="Email (optional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Select
              id="profile-area"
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
              id="profile-address"
              label="Saved delivery address"
              placeholder="House, road, flat, area, and landmark"
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
            />
            <Button type="submit" variant="primary" fullWidth>
              Save changes
            </Button>
          </form>
        </section>

        {/* Right: Order History */}
        <section className="rounded-[12px] border border-line-300 bg-surface p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-line-300 pb-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-green-600" aria-hidden="true" />
              <h2 className="text-[20px] text-ink-900">
                My orders ({orders.length})
              </h2>
            </div>
            <Link
              href="/order-lookup"
              className="text-[13px] font-semibold text-green-600 hover:underline"
            >
              Lookup another order
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-[15px] font-semibold text-ink-900">
                No orders yet
              </p>
              <p className="mt-1 text-[14px] text-slate-600">
                Orders placed with {user.phone} will appear here automatically.
              </p>
              <Link
                href="/category/all"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-green-600 bg-surface px-5 text-[14px] font-semibold text-green-600 hover:bg-porcelain-100"
              >
                Browse catalog
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line-300">
              {orders.map((order) => (
                <li key={order.orderNumber} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/order-confirmation/${encodeURIComponent(order.orderNumber)}`}
                        className="font-price text-[17px] text-green-600 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-[12px] text-slate-600">
                        {formatShortDate(order.createdAt)} · {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-price text-[17px] text-ink-900">
                        {formatTk(order.totalTk)}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </div>
                  <p className="mt-1.5 text-[13px] text-slate-600">
                    {order.items
                      .map((i) => `${i.name} × ${i.quantity}`)
                      .join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
