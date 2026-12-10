
import type { Metadata } from "next";
import { DashboardView } from "@/features/super-admin/dashboard/components/DashboardView";

export const metadata: Metadata = {
  title: "Overview | Super Admin",
  description: "Monitor RetailOS platform growth, subscriptions and revenue.",
};

export default function SuperAdminDashboardPage() {
  return <DashboardView />;
}
