
import type { Metadata } from "next";
import { ActivityLogsView } from "@/features/super-admin/activity-logs/components/ActivityLogsView";

export const metadata: Metadata = {
  title: "Activity Logs | RetailOS Super Admin",
  description: "Review platform administrator activity and audit history.",
};

export default function ActivityLogsPage() {
  return <ActivityLogsView />;
}

