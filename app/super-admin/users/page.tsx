
import type { Metadata } from "next";
import { PlatformUsersView } from "@/features/super-admin/users/components/PlatformUsersView";

export const metadata: Metadata = {
  title: "Platform Users | RetailOS Super Admin",
  description: "Manage RetailOS platform administrators and access.",
};

export default function PlatformUsersPage() {
  return <PlatformUsersView />;
}

