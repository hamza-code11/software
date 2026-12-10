import type { Metadata } from "next";
import { BusinessesView } from "@/features/super-admin/businesses/components/BusinessesView";

export const metadata: Metadata = {
  title: "Businesses | RetailOS Super Admin",
  description: "Manage registered businesses on the RetailOS platform.",
};

export default function BusinessesPage() {
  return <BusinessesView />;
}
