
import type { ReactNode } from "react";
import { AppShell } from "@/components/super-admin/layout/AppShell";

interface SuperAdminLayoutProps {
  children: ReactNode;
}

export default function SuperAdminLayout({
  children,
}: SuperAdminLayoutProps) {
  return <AppShell>{children}</AppShell>;
}

