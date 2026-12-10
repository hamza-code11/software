
import type { Metadata } from "next";
import { PaymentsView } from "@/features/super-admin/payments/components/PaymentsView";

export const metadata: Metadata = {
  title: "Payments | RetailOS Super Admin",
  description: "Manage and review RetailOS subscription payments.",
};

export default function PaymentsPage() {
  return <PaymentsView />;
}

