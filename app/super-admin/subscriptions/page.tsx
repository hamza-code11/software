import type { Metadata } from "next";
import { SubscriptionsView } from "@/features/super-admin/subscriptions/components/SubscriptionsView";

export const metadata: Metadata = {
  title: "Subscriptions | RetailOS Super Admin",
  description: "Manage RetailOS business subscriptions.",
};

export default function SubscriptionsPage() {
  return <SubscriptionsView />;
}