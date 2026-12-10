
import type { Metadata } from "next";
import { SupportTicketsView } from "@/features/super-admin/support/components/SupportTicketsView";

export const metadata: Metadata = {
  title: "Support Tickets | RetailOS Super Admin",
  description: "Manage and resolve RetailOS business support tickets.",
};

export default function SupportPage() {
  return <SupportTicketsView />;
}

