"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppDataStore } from "@/stores/appDataStore";

export default function AdminIndexPage() {
  const router = useRouter();
  const adminAuthenticated = useAppDataStore((s) => s.adminAuthenticated);

  useEffect(() => {
    router.replace(adminAuthenticated ? "/admin/orders" : "/admin/login");
  }, [adminAuthenticated, router]);

  return null;
}
