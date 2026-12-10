import type { Metadata } from "next";
import { DashboardView } from "@/features/app/dashboard/components/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "A real-time overview of your retail business performance.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
