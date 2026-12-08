import React from "react";
import { ToastContainer } from "@/components/ui/Toast";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-porcelain-100 px-4 py-10 sm:px-5">
      <main className="w-full">{children}</main>
      <ToastContainer />
    </div>
  );
}
