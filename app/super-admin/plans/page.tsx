import type { Metadata } from "next";

import { PlansView } from "@/features/super-admin/plans/components/PlansView";

export const metadata: Metadata = {
  title: "Plans & Pricing | RetailOS Super Admin",
  description: "Manage RetailOS subscription plans and pricing.",
};

export default function PlansPage() {
  return <PlansView />;
}