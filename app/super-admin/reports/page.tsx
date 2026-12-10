
import type { Metadata } from "next";
import { ReportsView } from "@/features/super-admin/reports/components/ReportsView";

export const metadata: Metadata = {
  title: "Reports & Analytics | RetailOS Super Admin",
  description:
    "Monitor RetailOS platform growth, subscriptions and revenue analytics.",
};

export default function ReportsPage() {
  return <ReportsView />;
}

