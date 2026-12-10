
import type { Metadata } from "next";
import { PlatformSettingsView } from "@/features/super-admin/settings/components/PlatformSettingsView";

export const metadata: Metadata = {
  title: "Platform Settings | RetailOS Super Admin",
  description: "Manage global RetailOS platform settings and policies.",
};

export default function PlatformSettingsPage() {
  return <PlatformSettingsView />;
}

