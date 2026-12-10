
import type { Metadata } from "next";
import { AnnouncementsView } from "@/features/super-admin/announcements/components/AnnouncementsView";

export const metadata: Metadata = {
  title: "Announcements | RetailOS Super Admin",
  description: "Create and manage RetailOS platform announcements.",
};

export default function AnnouncementsPage() {
  return <AnnouncementsView />;
}

